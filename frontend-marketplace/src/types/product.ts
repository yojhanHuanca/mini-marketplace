export type UserRole = "CUSTOMER" | "ADMIN";

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
}

export interface Product {
  id: number;
  nombre: string;
  precio: number | string;
  descripcion?: string | null;
  createdAt?: string;
  updatedAt?: string;
  categoryId?: number | null;
  imageUrl?: string | null;
  category?: Category | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface SessionUser {
  id: number;
  nombre: string;
  email: string;
  role: UserRole;
}
