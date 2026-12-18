import type { Metadata } from "next";
import { Suspense } from "react";
import { SettingsScreen, SettingsWithState } from "./_components/settings-screen";

export const metadata: Metadata = { title: "Settings" };

/**
 * Figma: Settings. Opens from My account and the footer.
 * `?state=change-password` opens the Change password pop-up.
 */
export default function SettingsPage() {
  return (
    <Suspense fallback={<SettingsScreen />}>
      <SettingsWithState />
    </Suspense>
  );
}
