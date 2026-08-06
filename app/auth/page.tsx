import type { Metadata } from "next";

import { AuthForm } from "@/components/auth-form";

// Wrapper mínimo de Server Component: solo existe para exportar metadata.
export const metadata: Metadata = {
  title: "Acceso al sistema",
};

export default function AuthPage() {
  return <AuthForm />;
}
