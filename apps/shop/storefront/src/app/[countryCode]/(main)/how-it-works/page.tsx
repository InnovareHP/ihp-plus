import { Metadata } from "next"

import HowItWorksTemplate from "@modules/how-it-works/templates"

export const metadata: Metadata = {
  title: "How it works",
  description:
    "Order online in minutes, approve a free digital proof, and we print and ship it to your door with tracking.",
}

export default function HowItWorksPage() {
  return <HowItWorksTemplate />
}
