"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminOnly } from "@/components/AdminOnly";
import { ProductForm } from "@/components/ProductForm";
import { Alert, BackLink, Spinner } from "@/components/ui";
import { ApiError, api } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getProduct(Number(id))
      .then(setProduct)
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : "No se pudo cargar el producto"));
  }, [id]);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <BackLink href="/products">Volver al listado</BackLink>
      <h1 className="text-xl font-semibold tracking-tight">Editar producto</h1>
      <AdminOnly>
        {error ? <Alert tone="error">{error}</Alert> : !product ? <Spinner /> : <ProductForm product={product} />}
      </AdminOnly>
    </div>
  );
}
