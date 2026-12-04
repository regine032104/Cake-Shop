/* Static brand content shared across pages. Photos are from Unsplash (Unsplash License);
   each entry keeps its photographer credit so the About page can list them. */
const u = (id) => `https://images.unsplash.com/photo-${id}`;

export const BRAND_IMAGES = {
  hero: { url: u("1535141192574-5d4897c12636"), alt: "Three-tier vanilla wedding cake crowned with berries", handle: "alexagornago" },
  baker: { url: u("1625489461079-bcfdfe726d51"), alt: "Baker piping cream onto pastry shells", handle: "arsham_baseri" },
  archive: { url: u("1680171267594-f7913762b662"), alt: "Black-and-white photo of a baker decorating a tiered cake", handle: "mhnsw" },
  table: { url: u("1765946026563-4f9db06eb328"), alt: "Dessert table set up outdoors under a tree", handle: "jonathanborba" },
  celebration: { url: u("1758024375455-36e741cb5c8f"), alt: "Friends gathered around a birthday cake as it is cut", handle: "anniespratt" },
};

export const OCCASIONS = [
  { value: "Birthday", label: "Birthdays", note: "From first candles to fiftieth", category: "birthday" },
  { value: "Wedding", label: "Weddings", note: "Tiered heirlooms for the day", category: "wedding" },
  { value: "Anniversary", label: "Anniversaries", note: "For the years that count", category: "anniversary" },
  { value: "Graduation", label: "Graduations", note: "Toast the cap and gown", category: "graduation" },
  { value: "Valentine's", label: "Valentine's", note: "Hearts, bows and berries", category: "heart" },
  { value: "Kids party", label: "Kids' parties", note: "Playful, bright, and nut-aware", category: "kids" },
  { value: "Baby shower", label: "Baby showers", note: "Soft palettes, sweet welcomes", category: "cupcakes" },
  { value: "Christening", label: "Christenings", note: "Gentle, classic, all-white", category: "vintage" },
  { value: "Corporate", label: "Corporate", note: "Branded, boxed and on time", category: "cupcakes" },
  { value: "Holiday", label: "Holidays", note: "Seasonal bakes, limited runs", category: "seasonal" },
  { value: "Just because", label: "Just because", note: "No reason needed", category: "bento" },
];

export const FAQS = [
  {
    q: "How far in advance should I order?",
    a: "Most cakes in our collection need 2 days' notice; custom designs from the Design Studio need at least 3 days, and tiered wedding cakes 2–4 weeks. Checkout shows the earliest date your bag can be ready.",
  },
  {
    q: "Where do you deliver, and how much does it cost?",
    a: "We deliver across Metro Manila and select Rizal and Cavite cities in insulated vehicles. Delivery is a flat ₱150 and free on orders of ₱3,000 or more. You can also pick up from the studio at no cost.",
  },
  {
    q: "How do I pay?",
    a: "Choose cash on delivery or pickup, GCash, Maya, or bank transfer. For e-wallets and transfers, send payment and enter your reference number — our team checks every payment by hand before baking, and your order shows 'Awaiting verification' until then. We never charge a card on this site.",
  },
  {
    q: "Can you accommodate allergies or dietary needs?",
    a: "Every cake lists its allergens. We can make several recipes less sweet or nut-free on request, but our kitchen handles wheat, eggs, dairy and nuts, so we can't guarantee allergen-free cakes. Tell us in your order notes and we'll confirm what's possible.",
  },
  {
    q: "Can I bring my own design or a photo I saved?",
    a: "Yes. Upload a reference image in the Design Studio. We'll interpret it in our own hand-finished style rather than copying another baker's work exactly, and we'll confirm details before baking.",
  },
  {
    q: "What is your cancellation and change policy?",
    a: "You can cancel from your account while an order is still 'Order received'. Once confirmed, ingredients are prepared for you; message us at least 48 hours before your date for changes and we'll do our best.",
  },
  {
    q: "How should I store my cake?",
    a: "Keep cream and cheesecakes refrigerated and take them out 20–30 minutes before serving. Buttercream cakes are best enjoyed within 2 days; keep them away from direct sun and car dashboards.",
  },
];

export const PROCESS = [
  { n: "01", title: "Choose or design", body: "Pick from the collection or build your own, layer by layer." },
  { n: "02", title: "We confirm", body: "Our team reviews details, verifies payment and schedules your bake." },
  { n: "03", title: "Baked to order", body: "Small batches, real butter, and every finish piped by hand." },
  { n: "04", title: "Delivered with care", body: "Boxed, chilled, and on its way at your chosen time." },
];
