const DISH_IMAGES: Record<string, string> = {
  "bruschetta trio":
    "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=900&q=80",
  "crispy calamari":
    "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=900&q=80",
  "grilled ribeye steak":
    "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80",
  "truffle mushroom risotto":
    "https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=900&q=80",
  tiramisu:
    "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80",
  "sparkling berry lemonade":
    "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80",
};

const CATEGORY_FALLBACKS: Record<string, string> = {
  starters:
    "https://images.unsplash.com/photo-1541014741259-de529411b96a?auto=format&fit=crop&w=900&q=80",
  mains:
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80",
  desserts:
    "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=80",
  beverages:
    "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=80",
};

const DEFAULT_FOOD_IMAGE =
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80";

export function getFoodImageUrl(
  name: string,
  categoryName: string,
  imageUrl: string | null,
): string {
  if (imageUrl && imageUrl.trim().length > 0) return imageUrl;

  const byDish = DISH_IMAGES[name.trim().toLowerCase()];
  if (byDish) return byDish;

  const byCategory = CATEGORY_FALLBACKS[categoryName.trim().toLowerCase()];
  if (byCategory) return byCategory;

  return DEFAULT_FOOD_IMAGE;
}
