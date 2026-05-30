import { Recommendation } from "@/types/ai";
import { Service } from "@/types/models";

/**
 * Intelligent recommendation model that compiles personalized service suggestions
 * by evaluating vehicle profiles, historic booking intervals, and simulated weather states.
 */
export function getSmartRecommendations(
  vehicleType: string = "sedan",
  lastWashDaysAgo: number = 25,
  simulatedWeather: "sunny" | "rainy" | "dusty" = "dusty"
): Recommendation[] {
  const recommendations: Recommendation[] = [];

  // 1. Weather-driven triggers
  if (simulatedWeather === "rainy") {
    recommendations.push({
      serviceId: "wash-2",
      name: "AutoGlow Platinum Detail",
      price: 7500,
      category: "wash",
      confidence: 88,
      rationale: "Hydrophobic paint decontamination & machine wax polish repels storm water spots, protects clear coats, and resists mud adhesion during heavy rains."
    });
  } else if (simulatedWeather === "dusty") {
    recommendations.push({
      serviceId: "wash-1",
      name: "Signature Glow Wash",
      price: 1500,
      category: "wash",
      confidence: 95,
      rationale: "Dry winds near Kamulu accumulate fine dust on paintwork. Our gloss-enhancing spray wax creates an anti-static barrier that repels light dust particles."
    });
  }

  // 2. Vehicle-driven triggers
  if (vehicleType.toLowerCase() === "suv" || vehicleType.toLowerCase() === "truck") {
    recommendations.push({
      serviceId: "wash-1",
      name: "Signature Glow Wash",
      price: 1500,
      category: "wash",
      confidence: 91,
      rationale: "Heavier undercarriage mud buildup is common for larger SUV profiles operating near Kamulu Bypass. Includes high-pressure mud blaster cleaning."
    });
  } else if (vehicleType.toLowerCase() === "luxury" || vehicleType.toLowerCase() === "sedan") {
    // If not already added due to weather
    if (!recommendations.some(r => r.serviceId === "wash-2")) {
      recommendations.push({
        serviceId: "wash-2",
        name: "AutoGlow Platinum Detail",
        price: 7500,
        category: "wash",
        confidence: 85,
        rationale: "Restores high-gloss reflection and removes microscopic paint contaminants, optimal for maintaining resale values of premium sedan profiles."
      });
    }
  }

  // 3. Time-driven triggers
  if (lastWashDaysAgo > 30) {
    recommendations.push({
      serviceId: "wash-2",
      name: "AutoGlow Platinum Detail & Interior Restoration",
      price: 7500,
      category: "wash",
      confidence: 92,
      rationale: "It has been over 30 days since your last deep clean. We recommend an interior leather restoration and deep vacuuming to sanitize air filtration."
    });
  } else {
    // Standard parking suggestion for frequent visitors
    recommendations.push({
      serviceId: "parking-1",
      name: "Daily Express Pass",
      price: 300,
      category: "parking",
      confidence: 78,
      rationale: "Secure premium slot reservation matching your high-frequency detailing visits. Protects your freshly detailed car in shaded VIP bays."
    });
  }

  // Sort by confidence: highest first
  return recommendations.sort((a, b) => b.confidence - a.confidence);
}

/**
 * Wrapper to fetch recommendations matching a specific list of available service catalog items.
 */
export function getFilteredRecommendations(
  services: Service[],
  vehicleType?: string,
  lastWashDaysAgo?: number
): Recommendation[] {
  const genericRecommendations = getSmartRecommendations(vehicleType, lastWashDaysAgo);
  
  // Align recommendations with existing active services in database catalog
  return genericRecommendations.map((rec) => {
    const catalogItem = services.find((s) => s.id === rec.serviceId);
    if (catalogItem) {
      return {
        ...rec,
        price: catalogItem.price,
        name: catalogItem.name
      };
    }
    return rec;
  });
}
