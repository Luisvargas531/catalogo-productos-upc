"use client";

import { ProductForm } from "@/components/ProductForm";
import { AdminOnly } from "@/components/AdminOnly";
import { BackLink } from "@/components/ui";

export default function NewProductPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <BackLink href="/products">Volver al listado</BackLink>
      <h1 className="text-xl font-semibold tracking-tight">Nuevo producto</h1>
      <AdminOnly>
        <ProductForm />
      </AdminOnly>
    </div>
  );
}
