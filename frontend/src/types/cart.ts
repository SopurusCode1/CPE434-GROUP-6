export interface CartItem {
  productId: number;
  name: string;
  price: number;
  imageUrl: string | null;
  storeName: string;
  quantity: number;
  stockQuantity: number;
}

export type ApiMode = 'preview' | 'live';
