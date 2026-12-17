import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What information PizzaHub collects, how it is used and shared, and the choices you have.",
};

const UPDATED = "17 December 2026";
const CONTACT_EMAIL = "tahminatanni855@gmail.com";

const emailLink = (
  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
);

const sections: LegalSection[] = [
  {
    id: "scope",
    title: "What this policy covers",
    content: (
      <>
        <p>
          PizzaHub is an online marketplace where customers browse and order food from approved
          local vendors, and vendors list and manage their menu items. This policy explains what
          information the PizzaHub website and its server collect, why, who can see it, and the
          choices you have.
        </p>
        <p>
          It applies to everyone who uses PizzaHub: visitors browsing the public menu, customers,
          vendors and administrators.
        </p>
        <p>
          PizzaHub is the operator of this service and is based in Bangladesh. For privacy
          questions or account deletion requests, contact the operator at {emailLink} (see{" "}
          <a href="#contact">Contact</a>).
        </p>
      </>
    ),
  },
  {
    id: "information-we-collect",
    title: "Information we collect",
    content: (
      <>
        <h3>Account information</h3>
        <ul>
          <li>
            <strong>Name and email address</strong>, which you provide when you create an account
            or which Google shares with us if you sign in with Google.
          </li>
          <li>
            <strong>Password</strong>, if you register with email and password. It is stored only
            as a one-way hash, never in readable form.
          </li>
          <li>
            <strong>Account type</strong> (customer or vendor), chosen when you register.
            Administrator accounts cannot be created through registration.
          </li>
          <li>
            <strong>Profile picture</strong>, if one is provided by Google or added to a vendor
            profile.
          </li>
        </ul>

        <h3>Vendor information</h3>
        <ul>
          <li>
            <strong>Business name and location</strong> (city or area).
          </li>
          <li>
            <strong>Menu items</strong>: name, description, price, category, location and photo.
          </li>
          <li>
            <strong>Plan details</strong>: whether you use the Free or Premium plan, and when
            Premium ends.
          </li>
        </ul>

        <h3>Order information</h3>
        <p>
          When you place an order we store the item, the vendor, the delivery date, the delivery
          address you enter, any message you add for the vendor, and the order status with its
          timestamps (placed, accepted, rejected or cancelled).
        </p>

        <h3>Sign-in and security information</h3>
        <p>
          Each time you sign in, PizzaHub creates a session record containing your{" "}
          <strong>IP address</strong> and your browser&apos;s <strong>user agent</strong>{" "}
          (browser and device type), along with when the session was created and when it
          expires.
        </p>

        <h3>Payment records for vendor Premium</h3>
        <p>
          If a vendor buys Premium, PizzaHub stores a record of the payment: plan, amount,
          currency, status and payment date, plus the identifiers Stripe assigns to the checkout
          session, payment, customer and subscription. Card details are entered on Stripe&apos;s
          checkout page and are never sent to or stored by PizzaHub.
        </p>
      </>
    ),
  },
  {
    id: "google-sign-in",
    title: "Signing in with Google",
    content: (
      <>
        <p>
          You can sign in with your Google account instead of a password. PizzaHub asks Google
          only for the basic <strong>openid</strong>, <strong>email</strong> and{" "}
          <strong>profile</strong> permissions. It does not request access to your Gmail, Google
          Drive, contacts or any other Google data.
        </p>
        <p>From Google, PizzaHub receives and stores:</p>
        <ul>
          <li>your name, email address, whether Google has verified that email, and your profile picture link</li>
          <li>your Google account identifier, which links your Google sign-in to your PizzaHub account</li>
          <li>
            the sign-in tokens Google issues (an access token with its expiry time, and an ID
            token) and the permissions granted. PizzaHub does not use these tokens to access
            other Google services.
          </li>
        </ul>
        <p>
          <strong>Existing accounts.</strong> If a PizzaHub account with the same email address
          already exists and that email has been verified, signing in with Google links Google
          to that existing account. If the existing account&apos;s email has not been verified,
          Google sign-in is refused for that address. In that case, use your email and password.
        </p>
        <p>
          <strong>New accounts.</strong> A first-time Google sign-in for a new email address
          creates a customer account.
        </p>
        <p>
          To complete sign-in safely, PizzaHub briefly stores a random security value in a
          short-lived cookie (up to 5 minutes) and in a temporary record (up to 10 minutes).
        </p>
        <p>
          You can remove PizzaHub&apos;s access at any time in your Google Account&apos;s
          third-party access settings. This stops future Google sign-ins; it does not delete
          your PizzaHub account.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use-information",
    title: "How we use information",
    content: (
      <ul>
        <li>To create your account, sign you in and keep you signed in.</li>
        <li>To show the menu and let customers place, track and cancel orders.</li>
        <li>
          To pass order details to the vendor who prepares and delivers the order, and to show
          customers the vendor&apos;s response.
        </li>
        <li>
          To review vendor menu items before they appear publicly, and to keep the platform safe.
          This includes blocking accounts that misuse it.
        </li>
        <li>To process and confirm vendor Premium payments, and to apply the Premium plan.</li>
        <li>To protect accounts, for example by checking that each request comes from a valid session.</li>
      </ul>
    ),
  },
  {
    id: "who-can-see-information",
    title: "Who can see your information",
    content: (
      <>
        <ul>
          <li>
            <strong>Everyone, including visitors who are not signed in</strong>, can see approved
            menu items with their photos, prices and locations, and the vendor&apos;s business
            name and location.
          </li>
          <li>
            <strong>Vendors</strong> see, for each order placed with them: the customer&apos;s
            name and email address, the delivery address and date, and any message the customer
            added.
          </li>
          <li>
            <strong>Customers</strong> see the vendor&apos;s business name and location, and
            whether the vendor accepted or rejected their order.
          </li>
          <li>
            <strong>PizzaHub administrators</strong> can see all user accounts (names, email
            addresses, roles and business details). They can also see menu items and vendor
            Premium payment records. They can block accounts and approve, reject, deactivate or
            remove menu items.
          </li>
        </ul>
        <p>PizzaHub does not sell your personal information and does not show advertising.</p>
      </>
    ),
  },
  {
    id: "service-providers",
    title: "Services that process data for PizzaHub",
    content: (
      <>
        <p>PizzaHub relies on these third-party services to run:</p>
        <ul>
          <li>
            <strong>Vercel</strong> hosts the PizzaHub website and server, and processes every
            request you send to them.
          </li>
          <li>
            <strong>MongoDB Atlas</strong> hosts the database that stores the information
            described in this policy.
          </li>
          <li>
            <strong>Google</strong> provides &ldquo;Sign in with Google&rdquo;, if you choose to
            use it.
          </li>
          <li>
            <strong>ImgBB</strong> hosts the images vendors upload (menu item photos and vendor
            profile pictures). These images have public web addresses, so anyone with the link
            can view them.
          </li>
          <li>
            <strong>Stripe</strong> processes vendor Premium payments when Premium checkout is
            available. Customer food orders are not paid through Stripe.
          </li>
        </ul>
        <p>
          Each of these services handles data under its own terms and privacy policy.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    content: (
      <>
        <p>
          PizzaHub uses only what it needs to work. There are no analytics, tracking or
          advertising cookies.
        </p>
        <ul>
          <li>
            <strong>Session cookie</strong>: keeps you signed in. It cannot be read by page
            scripts, is sent only over secure connections on the live site, and expires after 7
            days unless your session is renewed by use. Signing out removes it.
          </li>
          <li>
            <strong>Google sign-in security cookie</strong>: lasts up to 5 minutes during Google
            sign-in (see above).
          </li>
          <li>
            <strong>Theme preference</strong>: if you switch between light and dark mode, your
            choice is saved in your browser&apos;s local storage. It never leaves your device.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long information is kept",
    content: (
      <>
        <ul>
          <li>Sign-in sessions expire 7 days after they were last renewed, and are removed when you sign out.</li>
          <li>Temporary Google sign-in records expire after 10 minutes.</li>
          <li>
            Accounts, orders, menu items and payment records are kept until they are deleted.
            PizzaHub does not currently delete them automatically on a schedule.
          </li>
          <li>
            Removing a menu item or changing a profile picture in PizzaHub does not delete the
            uploaded image from ImgBB.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "your-choices",
    title: "Your choices",
    content: (
      <>
        <ul>
          <li>
            <strong>Update your profile</strong>: customers can change their name; vendors can
            also change their business name, location and profile picture. Your email address
            cannot be changed in the app.
          </li>
          <li>
            <strong>Manage your orders</strong>: you can cancel an order while it is still
            pending.
          </li>
          <li>
            <strong>Manage your listings</strong>: vendors can edit, pause or delete their own
            menu items.
          </li>
          <li>
            <strong>Sign out</strong> at any time to end your session on that device.
          </li>
          <li>
            <strong>Google access</strong>: you can revoke PizzaHub in your Google Account
            settings.
          </li>
        </ul>
        <p>
          PizzaHub does not yet offer a self-service option to delete your account or download
          your data. To delete your account, or to ask what information PizzaHub holds about
          you, email {emailLink}. The <a href="#contact">Contact</a> section explains how.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    content: (
      <>
        <p>PizzaHub takes several steps to protect your information:</p>
        <ul>
          <li>the live site uses encrypted HTTPS connections</li>
          <li>passwords are stored only as one-way hashes</li>
          <li>the session cookie is HTTP-only, so page scripts cannot read it</li>
          <li>
            requests to protected pages use short-lived access tokens, valid for one hour, and
            the server checks your current account status on every request
          </li>
        </ul>
        <p>
          No online service can guarantee complete security, so please use a strong, unique
          password.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact the operator",
    content: (
      <>
        <p>
          PizzaHub is the operator of this service and is based in Bangladesh. To contact the
          operator about privacy, or to request that your account be deleted, email{" "}
          {emailLink}.
        </p>
        <h3>Privacy questions</h3>
        <p>
          Email {emailLink} to ask what information PizzaHub holds about you, to report something
          that looks wrong, or to ask about anything in this policy. Please include enough detail
          to identify the matter, and write from the email address you use for PizzaHub where
          possible.
        </p>
        <h3>Account deletion requests</h3>
        <p>
          PizzaHub does not offer self-service account deletion in the app. To request deletion,
          email {emailLink} and the operator will handle your request.
        </p>
        <ul>
          <li>
            Send the request from the email address you use for PizzaHub. This lets the request
            be matched to your account and helps show that it comes from you.
          </li>
          <li>
            Put &ldquo;Account deletion&rdquo; in the subject line, and say whether your account
            is a customer or vendor account.
          </li>
          <li>
            If the request cannot be matched to your account, you may be asked for more
            information before anything is deleted.
          </li>
        </ul>
        <p>
          Images already uploaded to ImgBB are hosted by ImgBB, and their links may keep working
          after your PizzaHub data is removed (see{" "}
          <a href="#retention">How long information is kept</a>).
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    content: (
      <p>
        If PizzaHub changes how it handles information, this page will be updated and the
        &ldquo;Last updated&rdquo; date above will change. Please also read the{" "}
        <Link href="/terms">Terms of Service</Link>.
      </p>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      updated={UPDATED}
      intro={
        <p>
          This policy describes how PizzaHub handles your information, based on how the service
          actually works today.
        </p>
      }
      sections={sections}
      related={{ href: "/terms", label: "Terms of Service" }}
    />
  );
}
