export interface ChatMessage {
  id: string;
  role: "user" | "model" | "system";
  content: string;
  timestamp: string;
  context?: {
    suggestedServices?: string[];
    activeBookingsCount?: number;
    parkingSlotStatus?: string;
  };
}

export interface Recommendation {
  serviceId: string;
  name: string;
  price: number;
  category: string;
  confidence: number; // 0 to 100
  rationale: string;
}

export interface DemandForecast {
  hour: string; // e.g., "08:00", "09:00"
  demandIndex: number; // 0 to 100
  label: "Low" | "Average" | "High";
  occupancyCount: number;
  totalSlots: number;
}

export interface RevenueForecast {
  date: string; // "YYYY-MM-DD"
  amount: number;
  type: "historical" | "predicted";
  lowerBound: number;
  upperBound: number;
}

export interface StaffOptimization {
  technicianId: string;
  technicianName: string;
  assignedBayId?: string;
  workloadIndex: number; // 0 to 100
  assignedBookingsCount: number;
  status: "balanced" | "overloaded" | "underutilized";
  recommendation: string;
}
