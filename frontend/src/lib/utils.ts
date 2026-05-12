/**
 * petaarti — Utility functions
 */

/** Format price in INR */
export function formatPrice(price: number): string {
  return `₹${price.toLocaleString("en-IN")}`;
}

/** Capitalize first letter */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/** Get stock display info */
export function getStockInfo(status: string): { label: string; className: string } {
  switch (status) {
    case "in_stock":
      return { label: "In Stock", className: "stock-in" };
    case "low_stock":
      return { label: "Low Stock", className: "stock-low" };
    case "out_of_stock":
      return { label: "Sold Out", className: "stock-out" };
    default:
      return { label: status, className: "" };
  }
}

/** Allergen icon map */
export const ALLERGEN_ICONS: Record<string, string> = {
  peanuts: "🥜",
  tree_nuts: "🌰",
  dairy: "🥛",
  gluten: "🌾",
  eggs: "🥚",
  soy: "🫘",
  shellfish: "🦐",
  fish: "🐟",
  sesame: "⚪",
};

/** Dietary preference display */
export const PREFERENCE_LABELS: Record<string, { icon: string; label: string }> = {
  vegan: { icon: "🌱", label: "Vegan" },
  vegetarian: { icon: "🥬", label: "Vegetarian" },
  zero_sugar: { icon: "🚫", label: "Zero Sugar" },
  keto: { icon: "🥑", label: "Keto" },
  jain: { icon: "☸️", label: "Jain" },
};

/** Group items by category */
export function groupByCategory<T extends { category: string }>(
  items: T[]
): Record<string, T[]> {
  return items.reduce(
    (acc, item) => {
      const cat = item.category || "Other";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    },
    {} as Record<string, T[]>
  );
}

/** Debounce function */
export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: unknown[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  }) as T;
}
