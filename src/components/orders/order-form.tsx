"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";
import type { OrderView, PublicMenuItem } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

const inputClass =
  "w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-60";

function tomorrow(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function OrderForm({ item }: { item: PublicMenuItem }) {
  const router = useRouter();
  const [deliveryDate, setDeliveryDate] = useState(tomorrow);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!deliveryDate) {
      setError("Choose a delivery date.");
      return;
    }
    if (deliveryAddress.trim().length < 5) {
      setError("Enter a delivery address of at least 5 characters.");
      return;
    }

    setPending(true);
    try {
      const response = await apiFetch<{ order: OrderView }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          itemId: item.id,
          deliveryDate,
          deliveryAddress: deliveryAddress.trim(),
          message: message.trim() || undefined,
        }),
      });
      toast.success("Order placed. The vendor will confirm it shortly.");
      router.push(`/dashboard/orders/${response.order.id}`);
      router.refresh();
    } catch (caught) {
      const messageText =
        caught instanceof ApiError
          ? caught.message
          : "The order could not be placed. Please try again.";
      setError(messageText);
      toast.error(messageText);
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="deliveryDate" className="text-sm font-medium">
            Delivery date
          </label>
          <input
            id="deliveryDate"
            type="date"
            min={today()}
            value={deliveryDate}
            onChange={(event) => setDeliveryDate(event.target.value)}
            className={`${inputClass} h-10`}
            disabled={pending}
            required
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="deliveryAddress" className="text-sm font-medium">
            Delivery address
          </label>
          <input
            id="deliveryAddress"
            type="text"
            autoComplete="street-address"
            placeholder="House, road, area"
            value={deliveryAddress}
            onChange={(event) => setDeliveryAddress(event.target.value)}
            className={`${inputClass} h-10`}
            disabled={pending}
            maxLength={500}
            required
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="message" className="text-sm font-medium">
          Message <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <textarea
          id="message"
          rows={3}
          placeholder="Extra spicy, no onions, ring the bell…"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className={`${inputClass} py-2`}
          disabled={pending}
          maxLength={1000}
        />
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      <Button type="submit" className="h-11 w-full gap-2 text-sm" disabled={pending}>
        {pending ? <Loader2 className="size-4 animate-spin" /> : <ShoppingBag className="size-4" />}
        {pending ? "Placing order…" : `Place order · ${formatPrice(item.price)}`}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        One item per order. You can cancel while the order is still pending.
      </p>
    </form>
  );
}
