"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";
import { Alert, Spinner, buttonStyles } from "./ui";
import { ApiError, api } from "@/lib/api";
import { displayUtc, nowIsoUtc } from "@/lib/format";
import type { Category, Product, ProductInput, SubCategory } from "@/lib/types";

type Field = "upcCode" | "upcDescription" | "categoryCode" | "subCategoryCode";
type FieldErrors = Partial<Record<Field, string>>;

const UPC_REGEX = /^\d{12}$/;

/** Validación del Front (complementa, no reemplaza, la de la API). RN-001 y RN-006. */
function validate(v: Record<Field, string>): FieldErrors {
  const e: FieldErrors = {};
  if (!v.upcCode.trim()) e.upcCode = "El UpcCode es obligatorio";
  else if (!UPC_REGEX.test(v.upcCode.trim())) e.upcCode = "El UpcCode debe tener exactamente 12 dígitos numéricos";
  if (!v.categoryCode) e.categoryCode = "La categoría es obligatoria";
  if (!v.subCategoryCode) e.subCategoryCode = "La subcategoría es obligatoria";
  if (v.upcDescription.length > 255) e.upcDescription = "Máximo 255 caracteres";
  return e;
}

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const { session } = useAuth();
  const isEdit = product !== undefined;

  const [values, setValues] = useState<Record<Field, string>>({
    upcCode: product?.upcCode ?? "",
    upcDescription: product?.upcDescription ?? "",
    categoryCode: product?.categoryCode ?? "",
    subCategoryCode: product?.subCategoryCode ?? "",
  });
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // Fecha que se muestra en pantalla y se envía tal cual (HU-02 #7).
  const [now, setNow] = useState(nowIsoUtc);

  useEffect(() => {
    api
      .listCategories()
      .then(setCategories)
      .catch((err: unknown) => {
        setCategories([]);
        setFormError(err instanceof ApiError ? err.message : "No se pudieron cargar las categorías");
      });
    const timer = setInterval(() => setNow(nowIsoUtc()), 30_000);
    return () => clearInterval(timer);
  }, []);

  // HU-E3: las subcategorías dependen de la categoría elegida.
  useEffect(() => {
    if (!values.categoryCode) {
      setSubCategories([]);
      return;
    }
    let cancelled = false;
    setLoadingSubs(true);
    api
      .listSubCategories(values.categoryCode)
      .then((subs) => !cancelled && setSubCategories(subs))
      .catch((err: unknown) => {
        if (!cancelled) setFormError(err instanceof ApiError ? err.message : "No se pudieron cargar las subcategorías");
      })
      .finally(() => !cancelled && setLoadingSubs(false));
    return () => {
      cancelled = true;
    };
  }, [values.categoryCode]);

  function set(field: Field, value: string) {
    setValues((v) =>
      // Al cambiar la categoría se limpia la subcategoría elegida (HU-E3).
      field === "categoryCode" ? { ...v, categoryCode: value, subCategoryCode: "" } : { ...v, [field]: value },
    );
    setErrors((e) => ({ ...e, [field]: undefined }));
  }

  /**
   * HU-02 #5: aviso rápido de UPC duplicado consultando el listado completo.
   * Es solo una ayuda de UX; la garantía real es la API (409) y el UNIQUE de la BD.
   */
  async function findDuplicate(upcCode: string): Promise<Product | undefined> {
    const all = await api.listProducts();
    return all.find((p) => p.upcCode === upcCode && p.id !== product?.id);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const fieldErrors = validate(values);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    setSubmitting(true);
    try {
      const upcCode = values.upcCode.trim();
      const duplicate = await findDuplicate(upcCode);
      if (duplicate) {
        setErrors({
          upcCode: `El UpcCode ${upcCode} ya existe en el catálogo (${duplicate.upcDescription ?? "producto"} #${duplicate.id})`,
        });
        return;
      }

      const user = session?.username ?? "";
      const timestamp = nowIsoUtc();
      const input: ProductInput = {
        upcCode,
        upcDescription: values.upcDescription.trim(),
        categoryCode: values.categoryCode,
        subCategoryCode: values.subCategoryCode,
        dateAdded: product?.dateAdded ?? timestamp,
        addedBy: product?.addedBy ?? user,
        updatedDate: timestamp,
        modifiedBy: user,
      };

      if (isEdit) await api.updateProduct(product.id, input);
      else await api.createProduct(input);
      router.push(`/products?saved=${isEdit ? "updated" : "created"}`);
    } catch (err) {
      if (err instanceof ApiError) {
        // Errores de validación por campo (400) y conflicto de UPC (409) junto al campo.
        const apiFieldErrors: FieldErrors = {};
        for (const [field, messages] of Object.entries(err.fieldErrors)) {
          if (field in values) apiFieldErrors[field as Field] = messages[0];
        }
        if (err.status === 409) apiFieldErrors.upcCode = err.message;
        setErrors(apiFieldErrors);
        if (Object.keys(apiFieldErrors).length === 0) setFormError(err.message);
      } else {
        setFormError("Ocurrió un error inesperado al guardar");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (categories === null) return <Spinner label="Cargando formulario…" />;

  const control = (invalid: boolean) =>
    `mt-1 block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 disabled:bg-slate-100 ${
      invalid ? "border-red-400 focus:border-red-500 focus:ring-red-500" : "border-slate-300 focus:border-slate-500 focus:ring-slate-500"
    }`;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      {formError && <Alert tone="error">{formError}</Alert>}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField id="upcCode" label="UpcCode" required error={errors.upcCode}>
          <input
            id="upcCode"
            inputMode="numeric"
            maxLength={12}
            value={values.upcCode}
            onChange={(e) => set("upcCode", e.target.value)}
            className={`${control(!!errors.upcCode)} font-mono`}
            placeholder="12 dígitos, p. ej. 012345678905"
            aria-invalid={!!errors.upcCode}
            aria-describedby="upcCode-error"
          />
        </FormField>

        <FormField id="upcDescription" label="UpcDescription" error={errors.upcDescription}>
          <input
            id="upcDescription"
            maxLength={255}
            value={values.upcDescription}
            onChange={(e) => set("upcDescription", e.target.value)}
            className={control(!!errors.upcDescription)}
            placeholder="Nombre del producto"
          />
        </FormField>

        <FormField id="categoryCode" label="Categoría" required error={errors.categoryCode}>
          <select
            id="categoryCode"
            value={values.categoryCode}
            onChange={(e) => set("categoryCode", e.target.value)}
            className={control(!!errors.categoryCode)}
            aria-invalid={!!errors.categoryCode}
          >
            <option value="">Seleccione una categoría</option>
            {categories.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="subCategoryCode" label="SubCategoría" required error={errors.subCategoryCode}>
          <select
            id="subCategoryCode"
            value={values.subCategoryCode}
            onChange={(e) => set("subCategoryCode", e.target.value)}
            disabled={!values.categoryCode || loadingSubs}
            className={control(!!errors.subCategoryCode)}
            aria-invalid={!!errors.subCategoryCode}
          >
            <option value="">
              {!values.categoryCode
                ? "Primero seleccione una categoría"
                : loadingSubs
                  ? "Cargando…"
                  : "Seleccione una subcategoría"}
            </option>
            {subCategories.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <fieldset className="rounded-md border border-slate-200 bg-slate-50 p-4">
        <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Auditoría</legend>
        <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <ReadOnly label="DateAdded" value={displayUtc(product?.dateAdded ?? now)} />
          <ReadOnly label="AddedBy" value={product?.addedBy ?? session?.username ?? ""} />
          <ReadOnly label="UpdatedDate" value={displayUtc(now)} />
          <ReadOnly label="ModifiedBy" value={session?.username ?? ""} />
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Estos valores se envían con el formulario. La API registra la fecha del servidor y el usuario de la sesión.
        </p>
      </fieldset>

      <div className="flex justify-end gap-2">
        <button type="button" className={buttonStyles.secondary} onClick={() => router.back()} disabled={submitting}>
          Cancelar
        </button>
        <button type="submit" className={buttonStyles.primary} disabled={submitting}>
          {submitting ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear producto"}
        </button>
      </div>
    </form>
  );
}

function FormField({
  id,
  label,
  required,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label} {required && <span className="text-red-600" aria-hidden>*</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function ReadOnly({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-xs text-slate-500">{label}</span>
      <p className="font-medium text-slate-800">{value || "—"}</p>
    </div>
  );
}
