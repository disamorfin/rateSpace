import { API_URL } from './config';

export interface Product {
  id: number; name: string; description: string | null; category_id: number;
  brand_id: number | null; image_url: string | null; source: string | null;
  external_id: string | null; created_at: string;
}
export interface CategoryRecord { id: number; name: string; slug: string; }
export interface BrandRecord { id: number; name: string; }
export interface RatingRecord { id: number; product_id: number; score: number; review: string | null; updated_at: string; }
export const getMyRatings = (token: string) => apiRequest<RatingRecord[]>('/ratings/me', { headers: { Authorization: `Bearer ${token}` } });
export const persistRating = (productId: string, score: number, review: string, token: string, id?: number) =>
  apiRequest<RatingRecord>(id === undefined ? '/ratings' : `/ratings/${id}`, {
    method: id === undefined ? 'POST' : 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...(id === undefined ? { product_id: Number(productId) } : {}), score, review: review.trim() || null }),
  });

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(`${API_URL}${path}`, { ...options, signal: controller.signal });
    if (!response.ok) {
      let detail = `Ошибка сервера: ${response.status}`;
      try {
        const data = await response.json();
        if (typeof data.detail === 'string') detail = data.detail;
        else if (Array.isArray(data.detail)) detail = 'Проверь заполнение полей.';
      } catch {}
      throw new Error(detail);
    }
    return response.json();
  } catch (error) {
    if (controller.signal.aborted) throw new Error('Сервер долго не отвечает. Попробуй ещё раз.');
    throw error;
  } finally { clearTimeout(timer); }
}

export async function getProducts(): Promise<Product[]> {
  const products: Product[] = [];
  for (let offset = 0; ; offset += 100) {
    const page = await apiRequest<Product[]>(`/products?limit=100&offset=${offset}`);
    products.push(...page);
    if (page.length < 100) return products;
  }
}
export const getCategories = () => apiRequest<CategoryRecord[]>('/categories');
export const saveCategory = (data: { name: string; slug: string }, token: string, id?: number) =>
  apiRequest<CategoryRecord>(id === undefined ? '/categories' : `/categories/${id}`, {
    method: id === undefined ? 'POST' : 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
export const getBrands = () => apiRequest<BrandRecord[]>('/brands');
export function mediaUrl(path: string | null): string | null {
  if (!path) return null;
  return /^https?:\/\//i.test(path) ? path : `${API_URL}${path}`;
}
