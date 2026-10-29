export type Category = string;
export type Product = {
  id: string;
  name: string;
  brand: string;
  category: Category;
  categoryId: number;
  brandId: number | null;
  description?: string;
  imageUrl?: string | null;
};
export type Review = { id: number; productId: string; score: number; text: string; updatedAt: string; };
