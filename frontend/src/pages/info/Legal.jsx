import { useShop } from "../../context/ShopContext";
import { useSeo } from "../../lib/seo";
import { PageHeader } from "../../components/ui";

const UPDATED = "December 4, 2026";

const PRIVACY = [
  ["What we collect", "When you order, create an account or message us, we collect your name, email, mobile number, delivery address, order details and any notes, images or gift messages you choose to share. We do not collect or store card numbers."],
  ["How we use it", "To bake, schedule and deliver your order; to contact you about it; to verify manual payments; to keep your account, wishlist, moodboard and celebration planner; and to improve our menu. We don't sell your information."],
  ["Gift recipients", "If you send a gift, we use the recipient's name and number only to deliver it."],
  ["Uploads", "Reference and moodboard images you upload are stored with your order or account and seen only by you and our team. Please upload only images you have the right to share."],
  ["Storage & security", "Data is stored with our hosting and database providers. Passwords are hashed, connections are encrypted, and staff access is limited to what each role needs."],
  ["Your choices", "You can update your details in your account at any time, and ask us to export or delete your data by contacting us. Some order records may be kept as required for tax and accounting."],
  ["Data Privacy Act", "We handle personal information in line with the Philippine Data Privacy Act of 2012 (RA 10173). Contact us with any privacy questions or requests."],
  ["Cookies & local storage", "We use your browser's local storage to remember your bag, wishlist and sign-in. We do not use advertising trackers."],
];

const TERMS = [
  ["Orders", "An order is confirmed once our team accepts it and, for e-wallet or bank payments, verifies your payment. We'll contact you if we can't fulfil a request as described."],
  ["Prices & payment", "Prices are in Philippine pesos and include the cake as described. Delivery fees, gift extras and vouchers are shown before you place your order. We accept cash on delivery or pickup, GCash, Maya and bank transfer; online card payments are not processed on this site."],
  ["Lead times & scheduling", "Each cake lists its minimum notice. Custom designs need at least 3 days; complex or tiered designs may need longer and will be confirmed by quote."],
  ["Custom designs & references", "Design Studio previews are illustrative. Reference images guide our style; we hand-finish every cake and do not reproduce other bakers' protected designs exactly. Natural variation in colour and decoration is part of handmade work."],
  ["Changes & cancellations", "You may cancel from your account while the order is 'Order received'. After confirmation, please contact us at least 48 hours before your date; ingredients already purchased may be non-refundable."],
  ["Delivery", "Someone must be available to receive the cake. Once delivered or picked up, please store it as advised. Report any issue within 24 hours with photos."],
  ["Allergens", "Our kitchen handles wheat, eggs, dairy, soy and nuts. We list allergens for every cake but cannot guarantee an allergen-free environment."],
  ["Reviews", "Reviews are moderated before publishing. Reviews labelled 'Sample' are illustrative and not from real customers."],
];

export default function Legal({ doc }) {
  const { settings } = useShop();
  const isPrivacy = doc === "privacy";
  useSeo({ title: isPrivacy ? "Privacy policy" : "Terms of service" });
  const sections = isPrivacy ? PRIVACY : TERMS;
  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: isPrivacy ? "Privacy" : "Terms" }]} eyebrow={`Last updated ${UPDATED}`} title={isPrivacy ? "Privacy policy" : "Terms of service"}>
        {isPrivacy ? "How Whisk & Reverie collects, uses and protects your information." : "The plain-language terms that apply when you order from Whisk & Reverie."}
      </PageHeader>
      <div className="container-page max-w-3xl">
        <ol className="space-y-8">
          {sections.map(([h, p], i) => (
            <li key={h}>
              <h2 className="font-display text-2xl">
                <span className="mr-2 text-base text-berry">{i + 1}.</span>
                {h}
              </h2>
              <p className="mt-2 leading-relaxed text-cocoa-soft">{p}</p>
            </li>
          ))}
        </ol>
        <p className="mt-12 border-t hairline pt-6 text-sm text-cocoa-soft">
          Questions? Email{" "}
          <a className="link-underline text-berry" href={`mailto:${settings?.business?.email}`}>
            {settings?.business?.email}
          </a>
          .
        </p>
      </div>
    </>
  );
}
