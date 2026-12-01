export type Role = "admin" | "manager";

export interface Product {
  id: number;
  upcCode: string;
  upcDescription: string | null;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: string;
  updatedDate: string;
  addedBy: string;
  modifiedBy: string;
}

/** Cuerpo de POST/PUT. La auditoría se envía tal como se ve, pero el servidor es la fuente de verdad (DT-08). */
export interface ProductInput {
  upcCode: string;
  upcDescription: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: string;
  updatedDate: string;
  addedBy: string;
  modifiedBy: string;
}

export interface Category {
  code: string;
}

export interface SubCategory {
  code: string;
  categoryCode: string;
}

export interface Session {
  token: string;
  username: string;
  role: Role;
  /** Expiración en epoch ms (claim exp del JWT). */
  expiresAt: number | null;
}
