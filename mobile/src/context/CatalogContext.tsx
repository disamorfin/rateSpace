import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { Category, Product, Review } from '../types';
import { useAuth } from '../hooks/useAuth';
import { getProducts, getCategories, getBrands, mediaUrl, saveCategory, Product as ApiProduct, BrandRecord, CategoryRecord } from '../services/api';
import { createProduct, createBrand, renameProduct, uploadProductPhoto } from '../services/products';
import { getMyRatings, persistRating, RatingRecord } from '../services/api';

const mapReview = (r: RatingRecord): Review => ({ id: r.id, productId: String(r.product_id), score: r.score, text: r.review ?? '', updatedAt: r.updated_at });

type CatalogContextValue = {
  products: Product[]; reviews: Review[]; categories: Category[];
  categoryRecords: CategoryRecord[];
  editCategory: (name: string, slug: string, id?: number) => Promise<void>;
  isLoading: boolean; error: string; refresh: () => Promise<void>;
  addProduct: (name: string, brand: string, category: Category) => Promise<Product>;
  updateProductName: (id: string, name: string) => Promise<void>;
  uploadPhoto: (id: string, uri: string) => Promise<void>;
  saveReview: (productId: string, score: number, text: string) => Promise<void>;
  getReview: (id: string) => Review | undefined;
};
const CatalogContext = createContext<CatalogContextValue | undefined>(undefined);
export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const { user, token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<BrandRecord[]>([]);
  const [categoryRecords, setCategoryRecords] = useState<CategoryRecord[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const loadVersion = useRef(0);

  function mapProduct(p: ApiProduct, bs = brands, cs = categoryRecords): Product {
    return {
      id: String(p.id), name: p.name, brand: bs.find(b => b.id === p.brand_id)?.name ?? 'Без бренда',
      category: cs.find(c => c.id === p.category_id)?.name ?? 'Другое',
      categoryId: p.category_id, brandId: p.brand_id,
      description: p.description ?? undefined, imageUrl: mediaUrl(p.image_url),
    };
  }
  const refresh = useCallback(async () => {
    const version = ++loadVersion.current;
    setIsLoading(true); setError('');
    try {
      const [ps, bs, cs, rs] = await Promise.all([getProducts(), getBrands(), getCategories(), token ? getMyRatings(token) : Promise.resolve([])]);
      if (version !== loadVersion.current) return;
      setBrands(bs); setCategoryRecords(cs);
      setReviews(rs.map(mapReview));
      setProducts(ps.map(p => ({
        id: String(p.id), name: p.name, brand: bs.find(b => b.id === p.brand_id)?.name ?? 'Без бренда',
        category: cs.find(c => c.id === p.category_id)?.name ?? 'Другое',
        categoryId: p.category_id, brandId: p.brand_id,
        description: p.description ?? undefined, imageUrl: mediaUrl(p.image_url),
      })));
    } catch (err) {
      if (version === loadVersion.current) setError(err instanceof Error ? err.message : 'Не удалось загрузить каталог.');
    } finally {
      if (version === loadVersion.current) setIsLoading(false);
    }
  }, [token]);
  useEffect(() => {
    setReviews([]);
    void refresh();
    return () => { loadVersion.current += 1; };
  }, [user?.id, refresh]);

  const addProduct = async (name: string, brandName: string, category: Category) => {
    if (!token) throw new Error('Войди в аккаунт.');
    const categoryRecord = categoryRecords.find(c => c.name === category);
    if (!categoryRecord) throw new Error('Выбери доступную категорию.');
    let brand = brands.find(b => b.name.toLocaleLowerCase() === brandName.trim().toLocaleLowerCase());
    if (!brand) {
      if (!user?.is_admin) throw new Error('Такого бренда пока нет. Укажи существующий бренд или попроси администратора добавить новый.');
      brand = await createBrand(brandName.trim(), token);
      setBrands(prev => [...prev, brand!]);
    }
    const saved = await createProduct({ name: name.trim(), brand_id: brand.id, category_id: categoryRecord.id }, token);
    const product = mapProduct(saved, [...brands, brand]);
    setProducts(prev => [...prev, product]);
    return product;
  };
  const updateProductName = async (id: string, name: string) => {
    if (!token || !user?.is_admin) throw new Error('Недостаточно прав.');
    const saved = await renameProduct(id, name.trim(), token);
    setProducts(prev => prev.map(p => p.id === id ? mapProduct(saved) : p));
  };
  const uploadPhoto = async (id: string, uri: string) => {
    if (!token || !user?.is_admin) throw new Error('Недостаточно прав.');
    const saved = await uploadProductPhoto(id, uri, token);
    setProducts(prev => prev.map(p => p.id === id ? mapProduct(saved) : p));
  };
  const saveReview = async (productId: string, score: number, text: string) => {
    if (!token) throw new Error('Войди в аккаунт.');
    if (isLoading || error) throw new Error('Дождись загрузки оценок или обнови каталог.');
    const version = loadVersion.current;
    const saved = await persistRating(productId, score, text, token, reviews.find(r => r.productId === productId)?.id);
    if (version === loadVersion.current) setReviews(prev => [...prev.filter(r => r.productId !== productId), mapReview(saved)]);
  };
  const editCategory = async (name: string, slug: string, id?: number) => {
    if (!token || !user?.is_admin) throw new Error('Недостаточно прав.');
    const saved = await saveCategory({ name: name.trim(), slug: slug.trim() }, token, id);
    setCategoryRecords(prev => id === undefined ? [...prev, saved] : prev.map(c => c.id === id ? saved : c));
    setProducts(prev => prev.map(p => p.categoryId === saved.id ? { ...p, category: saved.name } : p));
  };
  return <CatalogContext.Provider value={{
    products, reviews, categories: categoryRecords.map(c => c.name), isLoading, error, refresh,
    categoryRecords, editCategory,
    addProduct, updateProductName, uploadPhoto, saveReview,
    getReview: id => reviews.find(r => r.productId === id),
  }}>{children}</CatalogContext.Provider>;
}
export function useCatalog() {
  const value = useContext(CatalogContext);
  if (!value) throw new Error('useCatalog requires CatalogProvider');
  return value;
}
