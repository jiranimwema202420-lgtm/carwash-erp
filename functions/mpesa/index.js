/* eslint-disable */
const functions = require("firebase-functions");
const admin = require("firebase-admin");

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

/**
 * Helper to generate Safaricom base64 credentials password.
 */
function generatePassword(shortcode, passkey, timestamp) {
  const raw = `${shortcode}${passkey}${timestamp}`;
  return Buffer.from(raw).toString("base64");
}

/**
 * 1. HTTPS Cloud Function to initiate Safaricom M-Pesa STK Push
 * Endpoint: https://<region>-<project>.cloudfunctions.net/stkPush
 */
exports.stkPush = functions.https.onRequest(async (req, res) => {
  res.set("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  try {
    const { amount, bookingId, userId, phoneNumber } = req.body;

    if (!phoneNumber || !amount || !bookingId || !userId) {
      res.status(400).json({ error: "Missing required checkout parameters: phone, amount, bookingId, userId." });
      return;
    }

    // Format phone: convert 07... to Safaricom standard 2547...
    let formattedPhone = phoneNumber.replace(/\s+/g, "").replace(/^\+/, "");
    if (formattedPhone.startsWith("0")) {
      formattedPhone = `254${formattedPhone.substring(1)}`;
    } else if (formattedPhone.startsWith("7")) {
      formattedPhone = `254${formattedPhone}`;
    }

    const mpesaAmount = Math.round(Number(amount));
    
    // Read Mpesa Config from functions config variables
    const consumerKey = functions.config().mpesa?.consumer_key;
    const consumerSecret = functions.config().mpesa?.consumer_secret;
    const shortcode = functions.config().mpesa?.shortcode;
    const passkey = functions.config().mpesa?.passkey;
    const callbackUrl = functions.config().mpesa?.callback_url;
    
    // Sandbox simulation fallback if configuration is missing
    if (!consumerKey || !consumerSecret || !shortcode || !passkey) {
      functions.logger.info("[Functions Sandbox] Initiating mock STK Push:", { formattedPhone, mpesaAmount });
      
      const mockCheckoutId = `ws_CO_Sandbox_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      const paymentRef = await db.collection("payments").add({
        bookingId,
        userId,
        amount: mpesaAmount,
        phoneNumber: formattedPhone,
        transactionId: mockCheckoutId,
        status: "pending",
        createdAt: new Date().toISOString()
      });

      res.status(200).json({
        success: true,
        sandbox: true,
        checkoutRequestId: mockCheckoutId,
        paymentId: paymentRef.id,
        message: "Sandbox simulator activated successfully."
      });
      return;
    }

    // Request Daraja Access Token
    const credentials = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");
    const tokenResponse = await fetch("https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials", {
      method: "GET",
      headers: { Authorization: `Basic ${credentials}` }
    });
    
    if (!tokenResponse.ok) {
      throw new Error(`Failed to request Daraja token: ${tokenResponse.statusText}`);
    }
    const tokenData = await tokenResponse.json();
    const token = tokenData.access_token;

    const timestamp = new Date().toISOString().replace(/[^0-9]/g, "").slice(0, 14);
    const password = generatePassword(shortcode, passkey, timestamp);

    const stkPayload = {
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: mpesaAmount,
      PartyA: formattedPhone,
      PartyB: shortcode,
      PhoneNumber: formattedPhone,
      CallBackURL: callbackUrl,
      AccountReference: `AutoGlow_${bookingId.slice(-4)}`,
      TransactionDesc: `AutoGlow Detailing Ticket ${bookingId.slice(-4)}`
    };

    const processResponse = await fetch("https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(stkPayload)
    });

    if (!processResponse.ok) {
      throw new Error("Safaricom Daraja processrequest rejected STK Push.");
    }

    const processResult = await processResponse.json();
    const checkoutRequestId = processResult.CheckoutRequestID;

    const paymentRef = await db.collection("payments").add({
      bookingId,
      userId,
      amount: mpesaAmount,
      phoneNumber: formattedPhone,
      transactionId: checkoutRequestId,
      status: "pending",
      createdAt: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      sandbox: false,
      checkoutRequestId,
      paymentId: paymentRef.id,
      message: "STK push initialized successfully."
    });

  } catch (err) {
    functions.logger.error("Cloud Function stkPush failed:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
});

/**
 * 2. HTTPS Cloud Function callback webhook to handle Safaricom API status callbacks
 * Endpoint: https://<region>-<project>.cloudfunctions.net/callbackWebhook
 */
exports.callbackWebhook = functions.https.onRequest(async (req, res) => {
  try {
    const payload = req.body;
    functions.logger.info("[Callback Function] Callback received payload:", JSON.stringify(payload));

    const callbackData = payload.Body?.stkCallback;
    if (!callbackData) {
      res.status(400).send("Invalid callback structure");
      return;
    }

    const { CheckoutRequestID, ResultCode, ResultDesc } = callbackData;

    const paymentsSnapshot = await db
      .collection("payments")
      .where("transactionId", "==", CheckoutRequestID)
      .where("status", "==", "pending")
      .limit(1)
      .get();

    if (paymentsSnapshot.empty) {
      res.status(200).json({ ResultCode: 0, ResultDesc: "Accepted" });
      return;
    }

    const paymentDoc = paymentsSnapshot.docs[0];

    if (ResultCode !== 0) {
      await paymentDoc.ref.update({
        status: "failed",
        gatewayResponse: ResultDesc
      });
      await db.collection("bookings").doc(paymentDoc.data().bookingId).update({
        status: "cancelled"
      });
      res.status(200).json({ ResultCode: 0, ResultDesc: "Processed decline" });
      return;
    }

    const metadata = callbackData.CallbackMetadata?.Item || [];
    let mpesaReceiptNumber = "";
    
    const receiptItem = metadata.find((item) => item.Name === "MpesaReceiptNumber");
    if (receiptItem && receiptItem.Value) {
      mpesaReceiptNumber = String(receiptItem.Value);
    }

    if (!mpesaReceiptNumber) {
      mpesaReceiptNumber = `FN_RCV_${CheckoutRequestID.slice(-6).toUpperCase()}`;
    }

    await paymentDoc.ref.update({
      status: "success",
      transactionId: mpesaReceiptNumber,
      gatewayResponse: "Success"
    });

    await db.collection("bookings").doc(paymentDoc.data().bookingId).update({
      status: "scheduled"
    });

    res.status(200).json({ ResultCode: 0, ResultDesc: "Processed successfully" });

  } catch (err) {
    functions.logger.error("[Callback Function] Processing failed:", err);
    res.status(200).json({ ResultCode: 1, ResultDesc: "Callback parsed with error" });
  }
});
