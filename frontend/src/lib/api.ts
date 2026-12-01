import { getToken } from "./session";
import type { Category, Product, ProductInput, SubCategory } from "./types";

/**
 * Único punto de acceso a la API.
 * - GET: token en Authorization: Bearer (PDF §7).
 * - POST/PUT/DELETE: token en el body, campo `token` (PDF §7, HU-02 #9).
 * - El JWT_SECRET NO se envía: el secreto vive solo en el servidor (DT-12).
 */
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly fieldErrors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Method = "GET" | "POST" | "PUT" | "DELETE";

let unauthorizedHandler: (() => void) | null = null;

/** El AuthProvider registra qué hacer ante un 401 (sesión expirada o inválida). */
export function onUnauthorized(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

interface ErrorBody {
  message?: string | string[];
  errors?: Record<string, string[]>;
  errorId?: string;
}

async function request<T>(method: Method, path: string, body?: object, auth = true): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  let payload: string | undefined;
  const token = auth ? getToken() : null;

  if (method === "GET") {
    if (token) headers.Authorization = `Bearer ${token}`;
  } else {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify({ ...body, token });
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: payload, cache: "no-store" });
  } catch {
    throw new ApiError(0, `No se pudo conectar con la API (${API_URL}). Verifique que esté en ejecución.`);
  }

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as ErrorBody;
    const message = Array.isArray(data.message)
      ? data.message.join(". ")
      : (data.message ?? `Error ${res.status}`);
    if (res.status === 401 && auth) unauthorizedHandler?.();
    throw new ApiError(
      res.status,
      data.errorId ? `${message} (errorId: ${data.errorId})` : message,
      data.errors ?? {},
    );
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

const enc = encodeURIComponent;

export const api = {
  login: (username: string, password: string) =>
    request<{ accessToken: string }>(
      "GET",
      `/auth/login?username=${enc(username)}&password=${enc(password)}`,
      undefined,
      false,
    ),
  listProducts: () => request<Product[]>("GET", "/products"),
  getProduct: (id: number) => request<Product>("GET", `/products/${id}`),
  createProduct: (input: ProductInput) => request<Product>("POST", "/products", input),
  updateProduct: (id: number, input: ProductInput) => request<Product>("PUT", `/products/${id}`, input),
  deleteProduct: (id: number) => request<void>("DELETE", `/products/${id}`, {}),
  listCategories: () => request<Category[]>("GET", "/categories"),
  listSubCategories: (categoryCode: string) =>
    request<SubCategory[]>("GET", `/categories/${enc(categoryCode)}/subcategories`),
};
