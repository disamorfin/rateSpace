import { Platform } from 'react-native';
import { File } from 'expo-file-system';
import { apiRequest, Product, BrandRecord } from './api';

const jsonHeaders = (token: string) => ({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' });
export const createBrand = (name: string, token: string) =>
  apiRequest<BrandRecord>('/brands', { method: 'POST', headers: jsonHeaders(token), body: JSON.stringify({ name }) });
export const createProduct = (data: { name: string; category_id: number; brand_id: number }, token: string) =>
  apiRequest<Product>('/products', { method: 'POST', headers: jsonHeaders(token), body: JSON.stringify(data) });
export const renameProduct = (id: string, name: string, token: string) =>
  apiRequest<Product>(`/products/${id}`, { method: 'PATCH', headers: jsonHeaders(token), body: JSON.stringify({ name }) });

export async function uploadProductPhoto(id: string, uri: string, token: string): Promise<Product> {
  const form = new FormData();
  if (Platform.OS === 'web') {
    const blob = await (await fetch(uri)).blob();
    form.append('file', blob, 'product.jpg');
  } else {
    form.append('file', new File(uri), 'product.jpg');
  }
  return apiRequest<Product>(`/products/${id}/image`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form,
  });
}
