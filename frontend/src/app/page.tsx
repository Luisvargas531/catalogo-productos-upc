"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Spinner } from "@/components/ui";

/** Redirige según exista o no una sesión guardada. */
export default function Home() {
  const { session, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready) router.replace(session ? "/products" : "/login");
  }, [ready, session, router]);

  return (
    <main className="mx-auto max-w-md px-4">
      <Spinner />
    </main>
  );
}
