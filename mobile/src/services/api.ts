const API_URL = "http://127.0.0.1:8000";

export interface Product {
  id: number;
  name: string;
  description: string | null;
  category_id: number;
  brand_id: number | null;
  image_url: string | null;
  source: string | null;
  external_id: string | null;
  created_at: string;
}

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(`${API_URL}/products`);

  if (!response.ok) {
    throw new Error(
      `Ошибка получения продуктов: ${response.status}`
    );
  }

  return response.json();
}
