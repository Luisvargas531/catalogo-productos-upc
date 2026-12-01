"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Alert, BackLink, Spinner, buttonStyles } from "@/components/ui";
import { ApiError, api } from "@/lib/api";
import { displayUtc } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { session } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getProduct(Number(id))
      .then(setProduct)
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : "No se pudo cargar el producto"));
  }, [id]);

  return (
    <div className="space-y-4">
      <BackLink href="/products">Volver al listado</BackLink>
      {error ? (
        <Alert tone="error">{error}</Alert>
      ) : !product ? (
        <Spinner label="Cargando producto…" />
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 px-6 py-4">
            <div>
              <h1 className="text-xl font-semibold tracking-tight">
                {product.upcDescription ?? <span className="italic text-slate-400">Sin descripción</span>}
              </h1>
              <p className="font-mono text-sm text-slate-500">UPC {product.upcCode}</p>
            </div>
            {session?.role === "admin" && (
              <Link href={`/products/${product.id}/edit`} className={buttonStyles.secondary}>
                Editar
              </Link>
            )}
          </div>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 px-6 py-5 text-sm sm:grid-cols-2">
            <Field label="Id" value={String(product.id)} />
            <Field label="UpcCode" value={product.upcCode} mono />
            <Field label="UpcDescription" value={product.upcDescription ?? "—"} />
            <Field label="Categoría" value={product.categoryCode} />
            <Field label="SubCategoría" value={product.subCategoryCode} />
            <Field label="Fecha de alta (DateAdded)" value={`${displayUtc(product.dateAdded)} · ${product.dateAdded}`} />
            <Field label="Dado de alta por (AddedBy)" value={product.addedBy} />
            <Field
              label="Fecha de modificación (UpdatedDate)"
              value={`${displayUtc(product.updatedDate)} · ${product.updatedDate}`}
            />
            <Field label="Modificado por (ModifiedBy)" value={product.modifiedBy} />
          </dl>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className={`mt-1 text-slate-900 ${mono ? "font-mono" : ""}`}>{value}</dd>
    </div>
  );
}
