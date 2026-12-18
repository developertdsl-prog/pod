import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardState } from "./_components/dashboard-state";
import { NewUserDashboard } from "./_components/new-user-dashboard";
import { ReturningDashboard } from "./_components/returning-dashboard";

export const metadata: Metadata = { title: "Dashboard" };

/** Figma: Dashboard and Dashboard – new user (`/dashboard?state=new-user`). */
export default function DashboardPage() {
  const returning = <ReturningDashboard />;
  return (
    <Suspense fallback={returning}>
      <DashboardState returning={returning} newUser={<NewUserDashboard />} />
    </Suspense>
  );
}
