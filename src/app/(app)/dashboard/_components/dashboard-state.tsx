"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Shows the new-user dashboard for `?state=new-user` (where Sign up lands).
 * TODO(api): decide from the account instead (no store connected and no batches yet).
 */
export function DashboardState({ returning, newUser }: { returning: ReactNode; newUser: ReactNode }) {
  const params = useSearchParams();
  return params.get("state") === "new-user" ? newUser : returning;
}
