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
    title: "Returns and reprints",
    summary: "What happens if something is wrong with your print.",
    sections: [
      {
        heading: "Our promise",
        paragraphs: [
          "If we make a mistake, we fix it at no cost. That covers prints that don't match the proof you approved, items damaged in transit, and a wrong quantity. We'll reprint the order or refund it, whichever you prefer.",
        ],
      },
      {
        heading: "How to ask",
        paragraphs: [
          `Email ${contactEmail} within ${reportWithinDays} days of delivery with your order number and photos of the problem. You don't need to send the items back unless we ask.`,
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
        heading: "Canceling an order",
        paragraphs: [
          "You can cancel for a full refund until printing starts. Once your order is printing it can't be canceled, because it's made just for you.",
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
          "We count visits and orders with anonymous statistics to improve the shop. These carry no names or email addresses.",
        ],
      },
      {
        heading: "Who we share it with",
        paragraphs: [
          "Only the services that help us run your order: Stripe for payments, carriers such as DHL for delivery (name, address and phone), Amazon Web Services for sending email, PostHog for anonymous statistics, and the providers that host our shop.",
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
          "Our Returns and reprints page explains when you can cancel and what we do if something is wrong.",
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
