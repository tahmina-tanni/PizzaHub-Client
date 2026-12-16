"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import type { SelfServiceRole } from "@/lib/constants";
import { safeReturnTo } from "@/lib/utils";
import { registerSchema } from "@/lib/validators";

const inputClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-60";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get("returnTo")) ?? "/dashboard";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // `?role=vendor` (e.g. from the footer's "Become a vendor" link) preselects
  // Vendor. Only that exact value is honoured; anything else keeps Customer.
  const [role, setRole] = useState<SelfServiceRole>(() =>
    searchParams.get("role") === "vendor" ? "vendor" : "customer",
  );
  const [businessName, setBusinessName] = useState("");
  const [location, setLocation] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = registerSchema.safeParse({
      name,
      email,
      password,
      role,
      businessName: role === "vendor" ? businessName : undefined,
      location: role === "vendor" ? location : undefined,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check your details and try again.");
      return;
    }

    setPending(true);
    const { error } = await authClient.signUp.email({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
      role: parsed.data.role,
      businessName: parsed.data.role === "vendor" ? parsed.data.businessName : undefined,
      location: parsed.data.role === "vendor" ? parsed.data.location : undefined,
    });
    setPending(false);

    if (error) {
      toast.error(error.message ?? "Unable to create your account.");
      return;
    }

    toast.success("Your PizzaHub account is ready.");
    router.push(returnTo);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <label htmlFor="name" className="text-sm font-medium">
          Full name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Your name"
          className={inputClass}
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={pending}
          required
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className={inputClass}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={pending}
          required
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          className={inputClass}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={pending}
          minLength={8}
          required
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="role" className="text-sm font-medium">
          Account type
        </label>
        <select
          id="role"
          name="role"
          className={inputClass}
          value={role}
          onChange={(event) => setRole(event.target.value as SelfServiceRole)}
          disabled={pending}
        >
          <option value="customer">Customer — order pizzas</option>
          <option value="vendor">Vendor — sell pizzas</option>
        </select>
      </div>

      {role === "vendor" ? (
        <>
          <div className="space-y-1.5">
            <label htmlFor="businessName" className="text-sm font-medium">
              Business name
            </label>
            <input
              id="businessName"
              name="businessName"
              type="text"
              autoComplete="organization"
              placeholder="Your pizza business"
              className={inputClass}
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              disabled={pending}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="location" className="text-sm font-medium">
              Location
            </label>
            <input
              id="location"
              name="location"
              type="text"
              autoComplete="address-level2"
              placeholder="City or area, e.g. Dhaka"
              className={inputClass}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              disabled={pending}
              maxLength={120}
              required
            />
            <p className="text-xs text-muted-foreground">
              Customers use this to find your kitchen in the public menu.
            </p>
          </div>
        </>
      ) : null}

      <Button type="submit" className="h-10 w-full" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
