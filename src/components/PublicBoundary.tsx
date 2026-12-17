"use client";

import { Suspense, type ReactNode } from "react";
import { useParams } from "next/navigation";

export function PublicBoundary({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  // Detail pages check records and access tokens before committing the HTTP status.
  const params = useParams();
  if (Object.keys(params).length) return <>{children}</>;
  return <Suspense fallback={fallback}>{children}</Suspense>;
}
