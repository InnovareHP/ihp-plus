// Business facts the policies quote; the owner confirms these before the pages go live.
export const POLICY_FACTS = {
  shopName: "IHP+ Print Shop",
  contactEmail: "shop@ihpplusglobal.com",
  mailingAddress: "4221 Bud Dr NE, Comstock Park, MI 49321, USA",
  reportWithinDays: 14,
  updated: "December 15, 2026",
}

export type PolicySection = { heading: string; paragraphs: string[] }
export type Policy = {
  slug: string
  title: string
  summary: string
  sections: PolicySection[]
}

const { shopName, contactEmail, mailingAddress, reportWithinDays } =
  POLICY_FACTS

export const POLICIES: Policy[] = [
  {
    slug: "ordering",
    title: "Ordering policy",
    summary: "How to place an order, approve your print and request changes.",
    sections: [
      {
        heading: "Before you order",
        paragraphs: [
          "Check the product, size, quantity and artwork for each item. Use artwork you have permission to print. At checkout, review your email, delivery address, shipping method and total before placing your order.",
          "We charge your card when you place the order. Approved business customers can pay by invoice under their agreed terms. Keep your confirmation email for the order number.",
        ],
      },
      {
        heading: "Review your proof",
        paragraphs: [
          "Compare the digital proof with your artwork. Check names, spelling, contact details, image placement and cropping. If anything needs changing, request a correction before you approve it.",
          "Printing starts after approval. A delay in approval can move your delivery date, even for rush orders.",
        ],
      },
      {
        heading: "Changes and cancellations",
        paragraphs: [
          `Email ${contactEmail} with your order number and requested changes as soon as possible. You can cancel for a full refund before printing starts. Once printing begins, we cannot cancel or change the print. We cannot redirect a parcel after the carrier receives it.`,
        ],
      },
    ],
  },
  {
    slug: "shipping",
    title: "Shipping",
    summary: "When your order ships, how it travels, and how to follow it.",
    sections: [
      {
        heading: "When we start",
        paragraphs: [
          "Every order begins with a proof. We print once you approve it, so the clock for printing starts at your approval, not when you place the order.",
          "Each shipping option at checkout shows its price. Rush orders go to the front of the print queue.",
        ],
      },
      {
        heading: "How it travels",
        paragraphs: [
          "International parcels ship with DHL Express. When your order ships we email you the tracking number, and your order page shows where the parcel is.",
          "Please check your shipping address before you pay. We can't redirect a parcel once the carrier has it.",
        ],
      },
      {
        heading: "Duties and import taxes",
        paragraphs: [
          "Parcels sent abroad can be charged import duties or taxes by the destination country. Unless checkout says they are included, they are paid by the person receiving the parcel.",
        ],
      },
      {
        heading: "Late or missing parcels",
        paragraphs: [
          `If your tracking hasn't moved for several days, or the parcel is marked delivered but you don't have it, email ${contactEmail} with your order number and we'll take it up with the carrier.`,
        ],
      },
    ],
  },
  {
    slug: "returns",
    title: "Refunds and reprints",
    summary: "How to inspect your delivery and request a refund or reprint.",
    sections: [
      {
        heading: "Inspect before opening",
        paragraphs: [
          "Check the shipping box before opening it. Then inspect the label, wrapping and any visible print before breaking the product seal. If you see damage or the wrong item, leave the affected package unopened and photograph the issue and label. We require these photos for refund requests involving visible problems.",
          "If you can only see the problem after opening, you can still request a refund or reprint. Stop using the affected items, keep the packaging and photograph the defect. For a shortage, tell us how many items you received.",
        ],
      },
      {
        heading: "What we cover",
        paragraphs: [
          "We cover incorrect items, prints that differ from your approved proof, transit damage and incorrect quantities at no cost to you. We'll reprint or refund the affected items, whichever you prefer.",
        ],
      },
      {
        heading: "How to ask",
        paragraphs: [
          `Within ${reportWithinDays} days of delivery, open the order in My Account and select "Report an issue". Submit one claim per item and include all affected units. For guest orders or help with a previous claim, email ${contactEmail} with your order number and photos of the problem. Tell us whether you prefer a refund or a reprint. You don't need to send the items back unless we ask.`,
        ],
      },
      {
        heading: "What isn't covered",
        paragraphs: [
          "Every item is printed to order, so we can't take returns for a change of mind.",
          "We print exactly what you approve. Spelling, details and layout in an approved proof are your responsibility, so please check it carefully. Colors on screen can look slightly different from ink on paper.",
        ],
      },
      {
        heading: "Your rights",
        paragraphs: [
          "This policy does not limit your rights under applicable consumer law.",
        ],
      },
      {
        heading: "Canceling an order",
        paragraphs: [
          "You can cancel for a full refund until printing starts. Once your order is printing it can't be canceled, because it's made just for you.",
        ],
      },
    ],
  },
  {
    slug: "production",
    title: "Production and rush orders",
    summary: "How proof approval affects your delivery date.",
    sections: [
      {
        heading: "Planning around a deadline",
        paragraphs: [
          "For US orders, the product page and checkout show how many business days standard and rush delivery take, counted from when you approve your proof. These are estimates. For an event deadline, email us before ordering so we can check capacity.",
        ],
      },
      {
        heading: "Proof changes and delays",
        paragraphs: [
          "We wait for your final approval before printing. Each revision or delay in approval moves the start date. Rush service gives your job priority once you approve it.",
        ],
      },
      {
        heading: "Rush fee refunds",
        paragraphs: [
          "If our production delay causes us to miss a confirmed rush deadline, email us with your order number. We will refund the extra amount paid above standard shipping. Delayed approval, address errors, customs and carrier delays do not qualify for this fee refund.",
        ],
      },
    ],
  },
  {
    slug: "address",
    title: "Incorrect addresses",
    summary: "How to correct an address and who pays for reshipping.",
    sections: [
      {
        heading: "Before dispatch",
        paragraphs: [
          "Check the street, unit, postal code and country at checkout. Email us immediately with your order number and corrected address. We will confirm whether we can update it. Once the carrier has the parcel, we cannot redirect it.",
        ],
      },
      {
        heading: "Returned parcels",
        paragraphs: [
          "If the address you entered causes a return, we will quote the reshipping cost for your approval before sending it again. If we used an address different from the one you confirmed, we cover the cost of correcting our mistake.",
        ],
      },
    ],
  },
  {
    slug: "damage",
    title: "Damaged or missing items",
    summary: "What to photograph and how to request a partial replacement.",
    sections: [
      {
        heading: "Inspect each parcel",
        paragraphs: [
          "Photograph visible damage and the shipping label before opening the affected package. For damage hidden inside, keep the packaging and photograph the affected prints as soon as you find the problem. Check for separate shipments before reporting missing items.",
        ],
      },
      {
        heading: "Report the affected quantity",
        paragraphs: [
          `Report the issue in My Account or email ${contactEmail} within ${reportWithinDays} days of delivery with the order number, item name, quantity ordered, quantity received and number affected. Attach photos of the issue and label. For a shortage, include a photo of the contents and packing slip if available.`,
        ],
      },
      {
        heading: "Partial replacements",
        paragraphs: [
          "If only part of your print run is affected, you can choose a free replacement of the affected quantity or a refund for those items. Keep the remaining prints. For an entire missing parcel, contact us with the tracking number.",
        ],
      },
    ],
  },
  {
    slug: "artwork-rights",
    title: "Intellectual property",
    summary: "Your rights and the permission we need to print your work.",
    sections: [
      {
        heading: "Ownership",
        paragraphs: [
          "You retain your rights to artwork you supply. Only upload files, logos, fonts and images you own or have permission to reproduce. If ordering for a client, obtain their approval first.",
        ],
      },
      {
        heading: "Permission to print",
        paragraphs: [
          "You give us permission to store, prepare, proof and reproduce your files to fulfill your order and requested reprints. This does not give us permission to use your artwork in advertising.",
        ],
      },
      {
        heading: "Public reviews",
        paragraphs: [
          `Only share photos you have permission to publish. By submitting a review, you allow us to display its text and photo on the product page. Email ${contactEmail} with the product link to report a rights issue or request removal.`,
        ],
      },
    ],
  },
  {
    slug: "cookies",
    title: "Cookie policy",
    summary: "What your browser stores and how we measure shop activity.",
    sections: [
      {
        heading: "Shop functions",
        paragraphs: [
          "Cookies help us remember your cart, keep you signed in and maintain your shopping session. Blocking cookies can prevent checkout or sign-in from working.",
        ],
      },
      {
        heading: "Analytics",
        paragraphs: [
          "When analytics is enabled, our server uses a browser identifier from the _medusa_cache_id cookie to group product views, cart additions, checkout starts and purchases in PostHog. We do not use advertising cookies.",
        ],
      },
      {
        heading: "Your controls",
        paragraphs: [
          `You can inspect, delete or block cookies in your browser settings. Clearing them may sign you out or disconnect you from your cart. Contact ${contactEmail} with privacy questions.`,
        ],
      },
    ],
  },
  {
    slug: "international",
    title: "International shipping",
    summary: "Customs clearance, import charges and refused shipments.",
    sections: [
      {
        heading: "Customs delays",
        paragraphs: [
          "International parcels travel by DHL Express. Customs inspections can extend the delivery estimate, including for rush orders. Follow the tracking link and respond promptly to requests for documents.",
        ],
      },
      {
        heading: "Duties and taxes",
        paragraphs: [
          "Unless checkout includes import charges, the recipient pays duties, import taxes and carrier clearance fees. Check these costs with your local customs office before ordering.",
        ],
      },
      {
        heading: "Refused shipments",
        paragraphs: [
          "Contact us before refusing a shipment. Refusing delivery or leaving duties unpaid can cause the parcel to be returned or abandoned. Refusal alone does not cancel a custom order. If the parcel returns, we will confirm any return charges and the cost of reshipping before you decide how to proceed.",
        ],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy policy",
    summary: "What we collect, why, and who sees it.",
    sections: [
      {
        heading: "What we collect",
        paragraphs: [
          "When you order: your name, email, phone number, shipping and billing addresses, and what you bought.",
          "Your designs: the files you upload, links you share and design briefs you write.",
          "If you make an account: your login details. If you ask for a quote: what you tell us in the form.",
          "Card details go straight to our payment processor, Stripe. We never see or store your full card number.",
        ],
      },
      {
        heading: "How we use it",
        paragraphs: [
          "To print and ship your order, send proofs and order updates, answer quote requests and support emails, and prevent fraud.",
          "If you leave items in your cart, we may send one reminder. Every reminder has an unsubscribe link, and order updates keep arriving after you unsubscribe.",
          "When enabled, we use a browser identifier to measure shopping activity. Reviews and photos you submit are public until removed. Contact us to request removal.",
        ],
      },
      {
        heading: "Who we share it with",
        paragraphs: [
          "Only the services that help us run your order: Stripe for payments, carriers such as DHL for delivery (name, address and phone), Amazon Web Services for sending email, PostHog for shop analytics, and the providers that host our shop.",
          "We don't sell your personal information.",
        ],
      },
      {
        heading: "Cookies",
        paragraphs: [
          "We use cookies to keep your cart, keep you signed in, and count anonymous visits. We don't use advertising cookies.",
        ],
      },
      {
        heading: "How long we keep it",
        paragraphs: [
          "As long as we need it to fulfil and reprint your orders, and to meet tax and accounting rules.",
        ],
      },
      {
        heading: "Your choices",
        paragraphs: [
          `You can ask to see, correct or delete your personal information. Email ${contactEmail} or write to ${mailingAddress}, and we'll reply within 30 days. Some order records must be kept by law.`,
          "Our shop is not meant for children under 13.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of sale",
    summary: "The agreement between you and us when you order.",
    sections: [
      {
        heading: "Your order",
        paragraphs: [
          `These terms apply to orders placed with ${shopName}. When you order we email a confirmation, and we start once you approve your proof.`,
          "Prices are shown in the currency of your region at checkout, along with shipping and any tax.",
        ],
      },
      {
        heading: "Proofs",
        paragraphs: [
          "We send a digital proof for every order and print nothing until you approve it. Please check spelling, details and layout carefully. An approved proof is what we print.",
        ],
      },
      {
        heading: "Your artwork",
        paragraphs: [
          "You confirm you have the right to use everything you send us, including logos, images and text, and you allow us to print it for your order.",
          "We may refuse artwork that is unlawful, infringes someone else's rights, or is offensive. If we refuse, we refund you in full.",
        ],
      },
      {
        heading: "Payment",
        paragraphs: [
          "Card payments are taken when you place the order. Approved business accounts may pay by invoice on the terms we agree with them.",
        ],
      },
      {
        heading: "Cancellations, reprints and refunds",
        paragraphs: [
          "Our Refunds and reprints page explains when you can cancel and what we do if something is wrong.",
        ],
      },
      {
        heading: "Delivery",
        paragraphs: [
          "Delivery times from carriers are estimates. Our Shipping page explains how parcels travel and who pays import duties.",
        ],
      },
      {
        heading: "Our responsibility",
        paragraphs: [
          "If something goes wrong with an order, the most we are responsible for is the amount you paid for it. Nothing in these terms limits rights you have under consumer law.",
        ],
      },
      {
        heading: "Changes and contact",
        paragraphs: [
          `We may update these terms. The version on this page when you order is the one that applies. Questions: ${contactEmail}.`,
          `Mailing address: ${mailingAddress}.`,
        ],
      },
    ],
  },
]

export const policyBySlug = (slug: string) =>
  POLICIES.find((policy) => policy.slug === slug)
