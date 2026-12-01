"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Alert, Spinner, buttonStyles } from "@/components/ui";
import { ApiError, api } from "@/lib/api";
import { displayUtc } from "@/lib/format";
import type { Product } from "@/lib/types";

const SAVED_MESSAGES: Record<string, string> = {
  created: "Producto creado correctamente.",
  updated: "Producto actualizado correctamente.",
};

function ProductList() {
  const { session } = useAuth();
  const isAdmin = session?.role === "admin";
  const router = useRouter();
  const saved = useSearchParams().get("saved");

  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(saved ? (SAVED_MESSAGES[saved] ?? null) : null);
  const [query, setQuery] = useState("");
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      setProducts(await api.listProducts());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo cargar el listado");
      setProducts([]);
    }
  }, []);

  useEffect(() => {
    void load();
    // Limpia ?saved= para que el aviso no reaparezca al recargar.
    if (saved) router.replace("/products");
  }, [load, saved, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!products || !q) return products ?? [];
    return products.filter((p) =>
      [p.upcDescription ?? "", p.upcCode, p.categoryCode, p.subCategoryCode].some((v) => v.toLowerCase().includes(q)),
    );
  }, [products, query]);

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await api.deleteProduct(toDelete.id);
      setSuccess(`Producto "${toDelete.upcDescription ?? toDelete.upcCode}" eliminado.`);
      setToDelete(null);
      await load(); // listado actualizado desde la API
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo eliminar el producto");
      setToDelete(null);
      if (err instanceof ApiError && err.status === 404) await load();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Productos</h1>
          <p className="text-sm text-slate-500">
            {products ? `${filtered.length} de ${products.length} productos` : "Cargando catálogo…"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por descripción, UPC o categoría"
            aria-label="Buscar productos"
            className="w-72 max-w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
          />
          {/* HU-04 #3: el manager no ve las opciones de crear, editar ni eliminar. */}
          {isAdmin && (
            <Link href="/products/new" className={buttonStyles.primary}>
              Nuevo producto
            </Link>
          )}
        </div>
      </div>

      {success && <Alert tone="success">{success}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      {products === null ? (
        <Spinner label="Cargando productos…" />
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
          {products.length === 0 ? "No hay productos en el catálogo." : "Ningún producto coincide con la búsqueda."}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3">UpcDescription</th>
                <th scope="col" className="px-4 py-3">UpcCode</th>
                <th scope="col" className="px-4 py-3">Categoría</th>
                <th scope="col" className="px-4 py-3">SubCategoría</th>
                <th scope="col" className="px-4 py-3">Fecha de alta</th>
                <th scope="col" className="px-4 py-3">Fecha de modificación</th>
                <th scope="col" className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5">
                    {p.upcDescription ?? <span className="italic text-slate-400">Sin descripción</span>}
                  </td>
                  <td className="px-4 py-2.5 font-mono">{p.upcCode}</td>
                  <td className="px-4 py-2.5">{p.categoryCode}</td>
                  <td className="px-4 py-2.5">{p.subCategoryCode}</td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">{displayUtc(p.dateAdded)}</td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">{displayUtc(p.updatedDate)}</td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right">
                    <div className="flex justify-end gap-3">
                      <Link href={`/products/${p.id}`} className={buttonStyles.link}>
                        Ver
                      </Link>
                      {isAdmin && (
                        <>
                          <Link href={`/products/${p.id}/edit`} className={buttonStyles.link}>
                            Editar
                          </Link>
                          {/* Botón, no enlace: eliminar nunca debe ser un GET (DT-09). */}
                          <button
                            type="button"
                            onClick={() => setToDelete(p)}
                            className="text-sm font-medium text-red-600 underline-offset-2 hover:underline"
                          >
                            Eliminar
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Eliminar producto"
        confirmLabel="Eliminar"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      >
        ¿Desea eliminar <strong>{toDelete?.upcDescription ?? "este producto"}</strong> (UPC{" "}
        <span className="font-mono">{toDelete?.upcCode}</span>)? Esta acción no se puede deshacer.
      </ConfirmDialog>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <ProductList />
    </Suspense>
  );
}
