export const metadata = { robots: { index: false, follow: false } };
import React from "react";
import { getSession } from "@/lib/auth";
import { AdminShell } from "@/components/AdminShell";

export default async function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    // Login page renders without shell
    return <>{children}</>;
  }
  return <AdminShell user={session}>{children}</AdminShell>;
}
