"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowLeft, ImagePlus, Info, Loader2, Save, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, ApiError, uploadVendorImage } from "@/lib/api";
import { FREE_ACTIVE_ITEM_LIMIT, MENU_CATEGORIES, type MenuCategory } from "@/lib/constants";
import type { VendorMenuItem, VendorOverview, VendorProfile } from "@/lib/types";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-60";

interface VendorMenuFormProps {
  mode: "create" | "edit";
  itemId?: string;
}

export function VendorMenuForm({ mode, itemId }: VendorMenuFormProps) {
  const router = useRouter();
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<{ key: string; message: string } | null>(null);
  const requestKey = `${mode}:${itemId ?? ""}`;

  const [name, setName] = useState("");
  const [category, setCategory] = useState<MenuCategory>("classic-pizza");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [plan, setPlan] = useState<VendorOverview["plan"] | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    if (mode === "edit" && itemId) {
      apiFetch<{ item: VendorMenuItem }>(`/vendor/menu/${encodeURIComponent(itemId)}`, {
        signal: controller.signal,
      })
        .then((response) => {
          const item = response.item;
          setName(item.name);
          setCategory(item.category);
          setDescription(item.description);
          setPrice(String(item.price));
          setLocation(item.location ?? "");
          setImageUrl(item.imageUrl);
          setLoadedKey(requestKey);
        })
        .catch((caught: unknown) => {
          if (caught instanceof Error && caught.name === "AbortError") return;
          setLoadError({
            key: requestKey,
            message:
              caught instanceof ApiError ? caught.message : "Could not load this menu item.",
          });
        });
    } else if (mode === "create") {
      apiFetch<{ profile: VendorProfile }>("/vendor/profile", { signal: controller.signal })
        .then((response) => {
          if (response.profile.location) {
            setLocation((current) => current || response.profile.location || "");
          }
        })
        .catch(() => {
          // Optional pre-fill; vendor can still enter location manually.
        });
      apiFetch<VendorOverview>("/vendor/overview", { signal: controller.signal })
        .then((response) => setPlan(response.plan))
        .catch(() => {
          // Optional plan notice; the server still enforces the limit.
        });
    }

    return () => controller.abort();
  }, [mode, itemId, requestKey]);

  const loadingInitial =
    mode === "edit" && loadedKey !== requestKey && loadError?.key !== requestKey;
  const activeLoadError = loadError?.key === requestKey ? loadError.message : null;

  async function handleImageSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadError(null);
    setUploadingImage(true);
    try {
      const uploaded = await uploadVendorImage(file);
      setImageUrl(uploaded.url);
      toast.success("Image uploaded to ImgBB.");
    } catch (caught) {
      const message =
        caught instanceof ApiError
          ? caught.message
          : "The image could not be uploaded. Please try again.";
      setUploadError(message);
      toast.error(message);
    } finally {
      setUploadingImage(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const trimmedLocation = location.trim();
    const numericPrice = Number(price);

    if (trimmedName.length < 2) {
      setFormError("Item name must be at least 2 characters.");
      return;
    }
    if (trimmedDescription.length < 10) {
      setFormError("Description must be at least 10 characters.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 1) {
      setFormError("Enter a valid price of at least 1 BDT.");
      return;
    }
    if (trimmedLocation.length < 2) {
      setFormError("Location must be at least 2 characters.");
      return;
    }
    if (!imageUrl) {
      setFormError("Upload a menu item image before saving.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: trimmedName,
        category,
        description: trimmedDescription,
        price: numericPrice,
        location: trimmedLocation,
        imageUrl,
      };

      if (mode === "edit" && itemId) {
        await apiFetch<{ item: VendorMenuItem }>(`/vendor/menu/${encodeURIComponent(itemId)}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        toast.success("Menu item updated and sent for admin review.");
      } else {
        await apiFetch<{ item: VendorMenuItem }>("/vendor/menu", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Menu item submitted with Pending status.");
      }

      router.push("/dashboard/vendor/menu");
      router.refresh();
    } catch (caught) {
      const message =
        caught instanceof ApiError
          ? caught.message
          : "Could not save the menu item. Please try again.";
      setFormError(message);
      toast.error(message);
      setSubmitting(false);
    }
  }

  if (loadingInitial) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-4">
        <div className="h-6 w-36 animate-pulse rounded bg-muted" />
        <div className="h-96 animate-pulse rounded-2xl border bg-muted/60" />
      </div>
    );
  }

  if (activeLoadError) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
        <h2 className="text-lg font-semibold">We couldn&apos;t load this menu item</h2>
        <p className="mt-2 text-sm text-muted-foreground">{activeLoadError}</p>
        <Link
          href="/dashboard/vendor/menu"
          className={cn(buttonVariants({ size: "lg" }), "mt-5 h-10 px-4")}
        >
          Back to My Menu Items
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <Link
        href="/dashboard/vendor/menu"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to My Menu Items
      </Link>

      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
          Vendor menu
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          {mode === "edit" ? "Edit menu item" : "Add new menu item"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {mode === "edit"
            ? "Update your dish details below. Saving content edits resets approval status to Pending until an admin reviews it."
            : "Upload a dish photo and fill in the details. New items start in Pending status until an admin approves them."}
        </p>
      </div>

      {mode === "edit" ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
          <Info className="mt-0.5 size-4 shrink-0" />
          <p>
            Editing menu content automatically resets this item&apos;s approval status to{" "}
            <strong>Pending</strong>, and it will stay hidden from customers until re-approved.
          </p>
        </div>
      ) : null}

      {mode === "create" && plan ? (
        <div
          data-testid="vendor-plan-notice"
          className="flex items-start gap-3 rounded-2xl border bg-muted/40 p-4 text-sm text-muted-foreground"
        >
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          {plan.isPremium ? (
            <p>
              <strong className="text-foreground">Premium plan:</strong> unlimited active menu
              items ({plan.activeItemCount} active now).
            </p>
          ) : (
            <p>
              <strong className="text-foreground">Free plan:</strong> {plan.activeItemCount} of{" "}
              {plan.activeLimit ?? FREE_ACTIVE_ITEM_LIMIT} active menu items in use.{" "}
              {plan.activeItemCount >= (plan.activeLimit ?? FREE_ACTIVE_ITEM_LIMIT)
                ? "Your active slots are full: if this item is approved, it is saved as inactive until you deactivate another item or "
                : `New items count towards the limit once an admin approves them. To list more than ${plan.activeLimit ?? FREE_ACTIVE_ITEM_LIMIT} at once, `}
              <Link href="/dashboard/vendor/subscription" className="font-medium text-primary underline">
                upgrade to Premium
              </Link>
              .
            </p>
          )}
        </div>
      ) : null}

      <form
        onSubmit={onSubmit}
        className="space-y-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6"
        noValidate
      >
        <div className="space-y-2">
          <span className="text-sm font-medium">Item image</span>
          <div className="flex flex-col gap-4 rounded-xl border border-dashed bg-muted/30 p-4 sm:flex-row sm:items-center">
            <div className="flex aspect-[4/3] w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted sm:w-44">
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageUrl}
                  alt={name || "Uploaded dish preview"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
                  <ImagePlus className="size-7" />
                  <span className="text-xs">No image yet</span>
                </div>
              )}
            </div>

            <div className="flex-1 space-y-2">
              <p className="text-xs text-muted-foreground">
                Upload a JPEG, PNG, or WebP image (up to 4 MB). Images are hosted through
                PizzaHub&apos;s secure ImgBB backend endpoint.
              </p>
              <label
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "inline-flex h-9 cursor-pointer gap-2 px-3",
                  uploadingImage && "pointer-events-none opacity-60",
                )}
              >
                {uploadingImage ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <UploadCloud className="size-4" />
                )}
                <span>
                  {uploadingImage
                    ? "Uploading…"
                    : imageUrl
                      ? "Replace image"
                      : "Choose image file"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={handleImageSelected}
                  disabled={uploadingImage || submitting}
                />
              </label>
              {uploadError ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {uploadError}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="item-name" className="text-sm font-medium">
              Item name
            </label>
            <input
              id="item-name"
              type="text"
              placeholder="e.g. Wood-Fired Pepperoni"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={`${inputClass} h-10`}
              maxLength={120}
              disabled={submitting}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="item-category" className="text-sm font-medium">
              Category
            </label>
            <select
              id="item-category"
              value={category}
              onChange={(event) => setCategory(event.target.value as MenuCategory)}
              className={`${inputClass} h-10`}
              disabled={submitting}
            >
              {MENU_CATEGORIES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="item-price" className="text-sm font-medium">
              Price (BDT)
            </label>
            <input
              id="item-price"
              type="number"
              min={1}
              max={1000000}
              step="1"
              placeholder="e.g. 850"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              className={`${inputClass} h-10`}
              disabled={submitting}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="item-location" className="text-sm font-medium">
              Location (area / city)
            </label>
            <input
              id="item-location"
              type="text"
              placeholder="e.g. Banani, Dhaka"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              className={`${inputClass} h-10`}
              maxLength={120}
              disabled={submitting}
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="item-description" className="text-sm font-medium">
            Description
          </label>
          <textarea
            id="item-description"
            rows={4}
            placeholder="Describe crust, toppings, size, or serving notes…"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className={`${inputClass} py-2.5`}
            maxLength={2000}
            disabled={submitting}
            required
          />
        </div>

        {formError ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
          >
            {formError}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <Link
            href="/dashboard/vendor/menu"
            className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}
          >
            Cancel
          </Link>
          <Button
            type="submit"
            className="h-10 gap-2 px-5"
            disabled={submitting || uploadingImage}
          >
            {submitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {submitting
              ? mode === "edit"
                ? "Saving changes…"
                : "Submitting item…"
              : mode === "edit"
                ? "Save changes"
                : "Submit menu item"}
          </Button>
        </div>
      </form>
    </div>
  );
}
