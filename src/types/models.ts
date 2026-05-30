/**
 * AutoGlow Services - Firestore Type Safety Models
 * Clean type definitions for all core collections mapping public and dashboard operations.
 */

export type UserRole = "super_admin" | "admin" | "staff" | "customer";
export type BookingStatus = "scheduled" | "in-progress" | "completed" | "cancelled";
export type TicketStatus = "active" | "used" | "expired" | "cancelled";
export type PaymentStatus = "pending" | "success" | "failed";
export type SlotStatus = "available" | "occupied" | "reserved";
export type ServiceCategory = "wash" | "parking" | "home";

/**
 * 1. Users Collection
 * Path: /users/{userId}
 */
export interface User {
  id: string;
  tenantId?: string; // Active business organization id
  email: string;
  displayName: string;
  role: UserRole;
  phoneNumber?: string;
  photoURL?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 2. Bookings Collection
 * Path: /bookings/{bookingId}
 */
export interface Booking {
  id: string;
  tenantId?: string; // Tenant partitioning id
  userId: string;
  serviceId: string;
  date: string;
  timeSlot: string;
  status: BookingStatus;
  totalAmount: number;
  customerName: string;
  phoneNumber: string;
  mpesaReceiptNumber?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 3. Tickets Collection
 * Path: /tickets/{ticketId}
 */
export interface Ticket {
  id: string;
  tenantId?: string; // Tenant partitioning id
  bookingId: string;
  userId: string;
  qrCodeString: string;
  status: TicketStatus;
  checkedInAt?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 4. Payments Collection
 * Path: /payments/{paymentId}
 */
export interface Payment {
  id: string;
  tenantId?: string; // Tenant partitioning id
  bookingId: string;
  userId: string;
  amount: number;
  phoneNumber: string;
  transactionId: string; // M-Pesa Receipt Code e.g. TCN_ABC123
  status: PaymentStatus;
  gatewayResponse?: string;
  createdAt: string;
}

/**
 * 5. Services Collection
 * Path: /services/{serviceId}
 */
export interface Service {
  id: string;
  tenantId?: string; // Tenant partitioning id
  name: string;
  price: number;
  duration: string;
  category: ServiceCategory;
  description: string;
  popular: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * 6. Parking Slots Collection
 * Path: /parking_slots/{slotId}
 */
export interface ParkingSlot {
  id: string;
  tenantId?: string; // Tenant partitioning id
  bayNumber: string;
  status: SlotStatus;
  currentBookingId?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 7. Reviews Collection
 * Path: /reviews/{reviewId}
 */
export interface Review {
  id: string;
  userId: string;
  bookingId: string;
  userName: string;
  userPhoto?: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
}

/**
 * 8. Notifications Collection
 * Path: /notifications/{notificationId}
 */
export interface Notification {
  id: string;
  tenantId?: string; // Tenant partitioning id
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

/**
 * 9. Organizations Collection
 * Path: /organizations/{orgId}
 */
export interface Organization {
  id: string;
  name: string;
  tenantType: "carwash" | "parking" | "cleaning";
  subPlan: "free" | "growth" | "enterprise";
  status: "active" | "suspended" | "trialing";
  createdAt: string;
  updatedAt: string;
  email: string;
  phoneNumber?: string;
  address?: string;
  seatsLimit: number;
  slotsLimit: number;
}
