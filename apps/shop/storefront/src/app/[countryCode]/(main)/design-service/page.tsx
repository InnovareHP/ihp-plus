import { Metadata } from "next"

import DesignServiceTemplate from "@modules/design-service/templates"

export const metadata: Metadata = {
  title: "Design service",
  description:
    "No design? Our creative team turns your logo and ideas into print-ready artwork, with a free proof before anything prints.",
}

export default function DesignServicePage() {
  return <DesignServiceTemplate />
}
