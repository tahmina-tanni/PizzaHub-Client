import type { Metadata } from "next";
import { Suspense } from "react";
import { VendorGuard } from "@/components/vendor/vendor-guard";
import { VendorMenuForm } from "@/components/vendor/vendor-menu-form";

export const metadata: Metadata = {
  title: "Edit Menu Item",
  description: "Update your PizzaHub menu item details.",
};

async function EditMenuLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <VendorMenuForm mode="edit" itemId={id} />;
}

export default function EditVendorMenuItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <VendorGuard>
      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-3xl space-y-4">
              <div className="h-6 w-36 animate-pulse rounded bg-muted" />
              <div className="h-96 animate-pulse rounded-2xl border bg-muted/60" />
            </div>
          }
        >
          <EditMenuLoader params={params} />
        </Suspense>
      </main>
    </VendorGuard>
  );
}
