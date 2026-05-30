import { create } from "zustand";
import { getAllDocsFromCol, setDocById, updateDocById } from "@/lib/firebase/firestore";

export interface Booking {
  id: string;
  customerName: string;
  vehicleModel: string;
  serviceType: string;
  date: string;
  time: string;
  status: "pending" | "in-progress" | "completed" | "cancelled";
  price: number;
}

export interface ServiceDetail {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  popular?: boolean;
  category: "wash" | "detail" | "ceramic" | "interior";
}

interface AppState {
  // UI State
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  // Mock Active Bookings State
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, "id" | "status">) => void;
  updateBookingStatus: (id: string, status: Booking["status"]) => void;
  deleteBooking: (id: string) => void;
  
  // Available Services Details
  services: ServiceDetail[];

  // Dynamic Firebase Operations
  fetchServices: () => Promise<void>;
  fetchBookings: () => Promise<void>;
  updateServicePrice: (id: string, price: number) => Promise<void>;
}

const INITIAL_SERVICES: ServiceDetail[] = [
  {
    id: "s1",
    name: "Signature Glow Wash",
    description: "Multi-stage hand wash, clean wheels, tire dressing, interior vacuum, clean windows & spray wax.",
    price: 49,
    duration: "45 Mins",
    category: "wash"
  },
  {
    id: "s2",
    name: "Interior Deep Restoration",
    description: "Full steam cleaning, shampoo upholstery/carpets, leather conditioning, odor removal & dash rejuvenation.",
    price: 149,
    duration: "2 Hours",
    popular: true,
    category: "interior"
  },
  {
    id: "s3",
    name: "AutoGlow Platinum Detail",
    description: "Signature wash + full interior deep restoration + paint decontamination & machine polish shine enhancer.",
    price: 249,
    duration: "4 Hours",
    category: "detail"
  },
  {
    id: "s4",
    name: "Ceramic Shield Coating",
    description: "Multi-year quartz glass nano protection for paint, glass, and wheels. Complete paint correction included.",
    price: 599,
    duration: "1 Day",
    popular: true,
    category: "ceramic"
  }
];

const INITIAL_BOOKINGS: Booking[] = [
  {
    id: "b1",
    customerName: "Alex Mercer",
    vehicleModel: "Tesla Model S Plaid (Matte Black)",
    serviceType: "Ceramic Shield Coating",
    date: "2026-05-26",
    time: "09:00 AM",
    status: "in-progress",
    price: 599
  },
  {
    id: "b2",
    customerName: "Sarah Jenkins",
    vehicleModel: "Porsche 911 GT3 (Chalk)",
    serviceType: "AutoGlow Platinum Detail",
    date: "2026-05-26",
    time: "11:30 AM",
    status: "pending",
    price: 249
  },
  {
    id: "b3",
    customerName: "Michael Chang",
    vehicleModel: "Audi RS e-tron GT (Tactical Green)",
    serviceType: "Signature Glow Wash",
    date: "2026-05-25",
    time: "02:00 PM",
    status: "completed",
    price: 49
  },
  {
    id: "b4",
    customerName: "Emily Watson",
    vehicleModel: "Range Rover Sport (Fuji White)",
    serviceType: "Interior Deep Restoration",
    date: "2026-05-27",
    time: "10:00 AM",
    status: "pending",
    price: 149
  }
];

export const useStore = create<AppState>((set) => ({
  // UI State
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  searchQuery: "",
  setSearchQuery: (query) => set({ searchQuery: query }),

  // Bookings State
  bookings: INITIAL_BOOKINGS,
  addBooking: (newBooking) => set((state) => {
    const booking: Booking = {
      ...newBooking,
      id: `b-${Math.random().toString(36).substr(2, 9)}`,
      status: "pending"
    };
    return { bookings: [booking, ...state.bookings] };
  }),
  updateBookingStatus: (id, status) => set((state) => ({
    bookings: state.bookings.map((b) => b.id === id ? { ...b, status } : b)
  })),
  deleteBooking: (id) => set((state) => ({
    bookings: state.bookings.filter((b) => b.id !== id)
  })),

  // Services Details
  services: INITIAL_SERVICES,

  // Dynamic Firebase Operations
  fetchServices: async () => {
    try {
      let data = await getAllDocsFromCol<ServiceDetail>("services");
      if (!data || data.length === 0) {
        for (const service of INITIAL_SERVICES) {
          await setDocById<ServiceDetail>("services", service.id, service);
        }
        data = INITIAL_SERVICES;
      }
      set({ services: data });
    } catch (error) {
      console.error("Error fetching services from Firestore:", error);
      set({ services: INITIAL_SERVICES });
    }
  },

  fetchBookings: async () => {
    try {
      let data = await getAllDocsFromCol<Booking>("bookings");
      if (!data || data.length === 0) {
        for (const booking of INITIAL_BOOKINGS) {
          await setDocById<Booking>("bookings", booking.id, booking);
        }
        data = INITIAL_BOOKINGS;
      }
      set({ bookings: data });
    } catch (error) {
      console.error("Error fetching bookings from Firestore:", error);
      set({ bookings: INITIAL_BOOKINGS });
    }
  },

  updateServicePrice: async (id: string, price: number) => {
    try {
      await updateDocById<ServiceDetail>("services", id, { price });
      set((state) => ({
        services: state.services.map((s) => s.id === id ? { ...s, price } : s)
      }));
    } catch (error) {
      console.error("Error updating service price in Firestore:", error);
      set((state) => ({
        services: state.services.map((s) => s.id === id ? { ...s, price } : s)
      }));
    }
  }
}));
