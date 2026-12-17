import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The rules for using PizzaHub as a customer or vendor: accounts, orders, listings, Premium and moderation.",
};

const UPDATED = "17 December 2026";
const CONTACT_EMAIL = "tahminatanni855@gmail.com";

const emailLink = (
  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
);

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About PizzaHub",
    content: (
      <>
        <p>
          PizzaHub is an online marketplace that connects customers with local food vendors.
          Vendors list pizzas, sides, beverages and desserts. Customers browse the menu and place
          orders directly with a vendor.
        </p>
        <p>
          PizzaHub is the operator of this service and is based in Bangladesh. You can contact
          the operator at {emailLink} (see <a href="#contact">Contact</a>).
        </p>
        <p>
          <strong>PizzaHub is the platform, not the restaurant.</strong> Each vendor is
          responsible for the food they list, its preparation, and its delivery to the customer.
        </p>
        <p>
          By creating an account or using PizzaHub you agree to these terms. How your information
          is handled is explained in the <Link href="/privacy-policy">Privacy Policy</Link>.
        </p>
      </>
    ),
  },
  {
    id: "accounts",
    title: "Accounts",
    content: (
      <>
        <ul>
          <li>
            Anyone can browse the public menu. To view item details you need to sign in. To
            place orders you need a customer account, and to list food you need a vendor account.
          </li>
          <li>
            You can register with an email address and password, or sign in with Google. A
            first-time Google sign-in creates a customer account.
          </li>
          <li>Vendors must provide a business name and location when registering.</li>
          <li>Please give accurate details, and keep your password to yourself.</li>
          <li>
            You are responsible for activity on your account. Sign out on shared devices.
          </li>
          <li>Administrator accounts are assigned by PizzaHub and cannot be self-registered.</li>
        </ul>
      </>
    ),
  },
  {
    id: "ordering",
    title: "Ordering as a customer",
    content: (
      <>
        <ul>
          <li>
            An order is a request to a vendor for one menu item, with a delivery address and a
            delivery date. The date must be today or later.
          </li>
          <li>Every new order starts as <strong>pending</strong>.</li>
          <li>
            The vendor then <strong>accepts</strong> or <strong>rejects</strong> it. An order is
            only confirmed once the vendor accepts it.
          </li>
          <li>
            You can <strong>cancel</strong> an order only while it is still pending. Once a
            vendor has accepted or rejected it, it can no longer be cancelled in PizzaHub.
          </li>
          <li>
            You cannot have two active (pending or accepted) orders for the same item on the same
            delivery date.
          </li>
          <li>Prices are shown in Bangladeshi Taka (BDT).</li>
        </ul>
      </>
    ),
  },
  {
    id: "payment",
    title: "Paying for food orders",
    content: (
      <>
        <p>
          PizzaHub does not take online payment for food orders. Orders are{" "}
          <strong>cash on delivery</strong>: you pay the vendor directly when your order is
          delivered.
        </p>
        <p>
          PizzaHub does not collect or process payment for food orders. If you have a problem
          with an order, the food, the payment or the delivery, report it to PizzaHub at{" "}
          {emailLink} and include the vendor&apos;s business name and the order&apos;s delivery
          date (see <a href="#contact">Contact the operator</a>).
        </p>
      </>
    ),
  },
  {
    id: "vendors",
    title: "Selling as a vendor",
    content: (
      <>
        <ul>
          <li>
            <strong>Approval.</strong> New and edited menu items are reviewed by a PizzaHub
            administrator. They appear on the public menu only after approval. An administrator
            can reject an item and give a reason.
          </li>
          <li>
            <strong>Accurate listings.</strong> Names, descriptions, prices, categories,
            locations and photos must be accurate, and must be your own or used with permission.
          </li>
          <li>
            <strong>Public images.</strong> Uploaded photos are hosted by the image service ImgBB
            at public web addresses.
          </li>
          <li>
            <strong>Orders.</strong> Please respond to pending orders by accepting or rejecting
            them. If you accept an order, you agree to prepare and deliver it on the chosen date
            and collect payment on delivery.
          </li>
          <li>
            <strong>Managing items.</strong> You can edit, pause or delete your own items. Edited
            items go back to pending approval.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "premium",
    title: "Vendor plans and Premium",
    content: (
      <>
        <ul>
          <li>
            <strong>Free plan:</strong> up to 3 active menu items at a time.
          </li>
          <li>
            <strong>Premium:</strong> removes that limit.
          </li>
          <li>
            Premium is bought through <strong>Stripe Checkout</strong>, a secure payment page run
            by Stripe. PizzaHub never receives your card details.
          </li>
          <li>
            The price, and whether it is a one-time payment for a fixed period or a recurring
            subscription, are shown on the Premium page and on Stripe&apos;s checkout page before
            you pay.
          </li>
          <li>
            Premium activates only after Stripe confirms the payment to PizzaHub. If you leave the
            checkout without paying, Premium is not activated.
          </li>
          <li>
            When Premium ends, any active items above the Free limit are paused automatically.
            They are not deleted, and you can choose which items to reactivate.
          </li>
          <li>
            Premium checkout is offered only while it is enabled. If it is not available, the
            Premium page says so and no payment can be made.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    content: (
      <>
        <p>When using PizzaHub, do not:</p>
        <ul>
          <li>place orders you do not intend to receive and pay for</li>
          <li>post false, misleading, offensive or unlawful listings or messages</li>
          <li>use another person&apos;s account, or try to access accounts or data that are not yours</li>
          <li>interfere with the service, or try to get around its access controls or plan limits</li>
        </ul>
      </>
    ),
  },
  {
    id: "moderation",
    title: "Moderation and account blocking",
    content: (
      <>
        <p>To keep the platform safe, PizzaHub administrators can:</p>
        <ul>
          <li>approve or reject menu items</li>
          <li>deactivate or remove menu items</li>
          <li>block accounts</li>
        </ul>
        <p>When an account is blocked:</p>
        <ul>
          <li>it immediately loses access to signed-in features</li>
          <li>a blocked vendor&apos;s items no longer appear on the public menu</li>
          <li>administrators can unblock the account later</li>
        </ul>
      </>
    ),
  },
  {
    id: "availability",
    title: "Availability of the service",
    content: (
      <>
        <p>
          PizzaHub depends on third-party services to work: hosting, the database, image hosting,
          Google sign-in and Stripe. Features may occasionally be unavailable or changed. For
          example, Premium checkout or image uploads may be paused.
        </p>
        <p>Menu items are available only while their vendor keeps them active.</p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact the operator",
    content: (
      <>
        <p>
          PizzaHub is the operator of this service and is based in Bangladesh. For questions
          about these terms, a listing, moderation or a blocked account, email {emailLink}.
        </p>
        <p>
          For privacy questions, to ask what information PizzaHub holds about you, or to request
          that your account be deleted, email {emailLink}. Account deletion is not self-service
          in the app; email the operator to make a request. The steps for privacy questions and
          deletion requests are described in the{" "}
          <Link href="/privacy-policy#contact">Privacy Policy</Link>.
        </p>
        <p>
          If you have a problem with a specific order, email the same address and include the
          vendor&apos;s business name and the order&apos;s delivery date.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    content: (
      <p>
        These terms may be updated as PizzaHub changes. The &ldquo;Last updated&rdquo; date above
        shows when they last changed.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      updated={UPDATED}
      intro={
        <p>
          These terms explain how PizzaHub works for customers and vendors, and the rules that
          keep it fair and safe for everyone.
        </p>
      }
      sections={sections}
      related={{ href: "/privacy-policy", label: "Privacy Policy" }}
    />
  );
}
