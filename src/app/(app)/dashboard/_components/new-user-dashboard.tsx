import type { ReactNode } from "react";
import { AiIcon, PhoneIcon, StoreIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { user } from "@/lib/data";

const STEPS: Array<{ icon: ReactNode; title: string; text: string; actions: ReactNode }> = [
  {
    icon: <StoreIcon size={34} />,
    title: "1. Connect your store",
    text: "Shopify or eBay. You can add more stores later.",
    actions: <Button href="/channels">Connect a store</Button>,
  },
  {
    icon: <AiIcon size={34} />,
    title: "2. Add designs",
    text: "Upload your own or generate them with AI.",
    actions: (
      <>
        <Button variant="outline" href="/create?mode=upload">
          Upload designs
        </Button>
        <Button variant="outline" href="/create?mode=ai">
          Generate with AI
        </Button>
      </>
    ),
  },
  {
    icon: <PhoneIcon size={34} />,
    title: "3. Choose phone models and publish",
    text: "We put your designs on cases and send them to your store.",
    actions: (
      <Button variant="outline" href="/create">
        Create batch
      </Button>
    ),
  },
];

/** Figma: Dashboard – new user. The first visit, with the Get started steps from the old dashboard. */
export function NewUserDashboard() {
  return (
    <div className="flex flex-col gap-7">
      <section className="flex flex-col gap-2 rounded-popup bg-teal-500 px-6 py-7 text-white sm:px-10 sm:py-9">
        <h1 className="type-banner">Welcome to Brandshipper, {user.firstName}</h1>
        <p className="type-17-semibold">Three steps and your first products are live</p>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="type-empty text-navy-900">Get started</h2>
        <ol className="flex flex-col gap-4">
          {STEPS.map((s) => (
            <li key={s.title} className="flex flex-col items-start gap-4 rounded-card border border-grey-200 px-5 py-5 sm:flex-row sm:items-center sm:gap-5 sm:px-7 sm:py-6">
              <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-teal-50">{s.icon}</span>
              <span className="flex flex-1 flex-col gap-1">
                <span className="type-card text-navy-900">{s.title}</span>
                <span className="type-15 text-grey-600">{s.text}</span>
              </span>
              <span className="flex flex-wrap items-center gap-3">{s.actions}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
