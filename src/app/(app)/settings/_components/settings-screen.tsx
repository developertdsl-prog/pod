"use client";

import { useSearchParams } from "next/navigation";
import { useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { accountSettings, type AccountSettings } from "@/lib/mock/account";
import { ChangePasswordModal } from "./change-password-modal";

type Errors = Partial<Record<keyof AccountSettings, string>>;

const EXAMPLE = { title: "Funny dog Rottweiler", model: "iPhone 17" };

function parsePrice(v: string) {
  const n = Number(v.replace(",", ".").replace(/^\$/, "").trim());
  return Number.isFinite(n) ? n : NaN;
}

function validate(v: AccountSettings): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Enter your name.";
  if (!v.email.trim()) e.email = "Enter your email.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = "Enter an email like name@example.com.";
  if (!v.productName.trim()) e.productName = "Enter a product name template.";
  else if (!v.productName.includes("{Design title}")) e.productName = "Add {Design title} so every product gets its own name.";
  else if (v.productName.length > 120) e.productName = "Keep the template under 120 characters.";
  const price = v.price.trim() ? parsePrice(v.price) : null;
  const compare = v.compareAtPrice.trim() ? parsePrice(v.compareAtPrice) : null;
  if (price !== null && (Number.isNaN(price) || price <= 0)) e.price = "Enter a price like 24.90.";
  if (compare !== null && (Number.isNaN(compare) || compare <= 0)) e.compareAtPrice = "Enter a price like 29.90.";
  else if (compare !== null && price !== null && !e.price && compare <= price) e.compareAtPrice = "Must be higher than the price per product.";
  return e;
}

/** Reads `?state=change-password` (opens that pop-up). Must be rendered inside <Suspense>. */
export function SettingsWithState() {
  const state = useSearchParams().get("state");
  return <SettingsScreen key={state ?? "default"} openPassword={state === "change-password"} />;
}

/** Figma: Settings, Change password and Changes saved. */
export function SettingsScreen({ openPassword = false }: { openPassword?: boolean }) {
  const toast = useToast();
  // Modal portals into document.body, so a pop-up open on the first render must wait for hydration.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [saved, setSaved] = useState<AccountSettings>(accountSettings);
  const [values, setValues] = useState<AccountSettings>(accountSettings);
  const [errors, setErrors] = useState<Errors>({});
  const [passwordOpen, setPasswordOpen] = useState(openPassword);

  const set = (key: keyof AccountSettings) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((all) => ({ ...all, [key]: undefined }));
  };

  const example = (values.productName.trim() || "{Design title}")
    .replaceAll("{Design title}", EXAMPLE.title)
    .replaceAll("{Phone model}", EXAMPLE.model);

  function save(e: FormEvent) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      // Keep what the user typed; move focus to the first field with an error.
      const first = Object.keys(found)[0];
      document.getElementById(`settings-${first}`)?.focus();
      return;
    }
    // TODO(api): PATCH /settings
    setSaved(values);
    toast("Changes saved");
  }

  function cancel() {
    setValues(saved);
    setErrors({});
  }

  return (
    <>
      <form onSubmit={save} noValidate className="flex flex-col gap-7">
        <PageHeader title="Settings" subtitle="Your account and default product settings" />

        <Card title="Account">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
            <Input id="settings-name" label="Name" autoComplete="name" value={values.name} onChange={set("name")} error={errors.name} />
            <Input id="settings-email" label="Email" type="email" autoComplete="email" value={values.email} onChange={set("email")} error={errors.email} />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-6">
            <Input
              label="Password"
              type="password"
              value="password12"
              readOnly
              tabIndex={-1}
              aria-describedby="settings-password-note"
              wrapperClassName="sm:flex-1"
            />
            <span id="settings-password-note" className="sr-only">
              Hidden. Use Change password to set a new one.
            </span>
            <Button variant="outline" onClick={() => setPasswordOpen(true)}>
              Change password
            </Button>
          </div>
        </Card>

        <Card title="Product defaults" subtitle="Used for every new batch. You can still change them before publishing.">
          <Input
            id="settings-productName"
            label="Product name"
            value={values.productName}
            onChange={set("productName")}
            error={errors.productName}
          />
          <p className="flex gap-1.5 type-14">
            <span className="font-semibold text-grey-600">Example:</span>
            <span className="text-navy-900">{example}</span>
          </p>
          <Textarea
            id="settings-description"
            label="Default description for phone cases"
            placeholder="No description yet. Add a text here and it will be used for every phone case."
            rows={4}
            value={values.description}
            onChange={set("description")}
            className="min-h-[120px]"
          />
          <div className="grid grid-cols-2 gap-4 sm:gap-6">
            <Input
              id="settings-price"
              label="Price per product"
              inputMode="decimal"
              placeholder="Not set"
              value={values.price}
              onChange={set("price")}
              error={errors.price}
            />
            <Input
              id="settings-compareAtPrice"
              label="Compare-at price"
              inputMode="decimal"
              placeholder="Not set"
              value={values.compareAtPrice}
              onChange={set("compareAtPrice")}
              error={errors.compareAtPrice}
            />
          </div>
        </Card>

        <div className="flex items-center gap-4">
          <Button type="submit">Save changes</Button>
          <Button variant="text" onClick={cancel}>
            Cancel
          </Button>
        </div>
      </form>

      {/* Outside the settings <form>: React events bubble through portals, so a nested submit would save settings too. */}
      <ChangePasswordModal
        open={mounted && passwordOpen}
        onClose={() => setPasswordOpen(false)}
        onChanged={() => {
          setPasswordOpen(false);
          toast("Password changed");
        }}
      />
    </>
  );
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5 rounded-card border border-grey-200 bg-white p-5 sm:p-7">
      <div className="flex flex-col gap-1">
        <h2 className="type-section text-navy-900">{title}</h2>
        {subtitle && <p className="type-15 text-grey-600">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}
