import { getBaseURL } from "@lib/util/env"
import { Metadata, Viewport } from "next"
// The opsz axis narrows headlines at display sizes, which is how the Figma file renders them.
import "@fontsource-variable/big-shoulders/opsz.css"
import "@fontsource/poppins/400.css"
import "@fontsource/poppins/500.css"
import "@fontsource/poppins/600.css"
import "@fontsource/poppins/700.css"
import "styles/globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  title: "IHP+ Print Shop",
}

export const viewport: Viewport = { themeColor: "#1346c5" }

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="en" data-mode="light">
      <body>
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
