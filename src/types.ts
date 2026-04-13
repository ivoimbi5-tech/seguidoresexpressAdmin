export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';

export interface User {
  uid: string;
  email: string;
  balance: number;
  role: 'admin' | 'user';
  displayName?: string;
  createdAt: any; // Firestore Timestamp
}

export interface Order {
  id: string;
  userId: string;
  service: string;
  quantity: number;
  status: OrderStatus;
  link: string;
  price: number;
  createdAt: any; // Firestore Timestamp
}
