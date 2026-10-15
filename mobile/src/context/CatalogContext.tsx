import React, { createContext, useContext, useMemo, useState } from 'react';
import { starterProducts } from '../data/products';
import { Category, Product, Review } from '../types';
type CatalogContextValue = { products: Product[]; reviews: Review[]; addProduct: (name:string, brand:string, category:Category)=>Product; saveReview:(productId:string,score:number,text:string)=>void; getReview:(id:string)=>Review|undefined; };
const CatalogContext = createContext<CatalogContextValue | undefined>(undefined);
export function CatalogProvider({children}:{children:React.ReactNode}) {
 const [products,setProducts]=useState<Product[]>(starterProducts);
 const [reviews,setReviews]=useState<Review[]>([]);
 const addProduct=(name:string,brand:string,category:Category):Product=>{
  const newProduct:Product={id:`local-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,name:name.trim(),brand:brand.trim(),category,emoji:category==='Табаки'?'🍓':category==='Энергетики'?'⚡':category==='Сладости'?'🍫':'📦'};
  setProducts(prev=>[newProduct,...prev]);return newProduct;
 };
 const saveReview=(productId:string,score:number,comment:string)=>{
  const review={productId,score,text:comment.trim(),updatedAt:new Date().toISOString()};
  setReviews(prev=>[...prev.filter(r=>r.productId!==productId),review]);
 };
 const getReview=(id:string)=>reviews.find(r=>r.productId===id);
 const value=useMemo(()=>({products,reviews,addProduct,saveReview,getReview}),[products,reviews]);
 return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}
export function useCatalog(){const context=useContext(CatalogContext);if(!context)throw new Error('useCatalog requires CatalogProvider');return context;}
