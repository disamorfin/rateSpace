export type Category = 'Табаки' | 'Энергетики' | 'Сладости' | 'Другое';
export type Product = { id: string; name: string; brand: string; category: Category; description?: string; emoji: string; }; 
export type Review = { productId: string; score: number; text: string; updatedAt: string; };
