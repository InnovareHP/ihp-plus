import { setCartId } from "@lib/data/cookies"
import { NextResponse } from "next/server"

const CART_ID = /^cart_[A-Z0-9]+$/

// The cart cookie is SameSite=strict, so an email link's cross-site redirect would arrive without
// it; a page that refreshes itself makes the final load same-site.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ countryCode: string; id: string }> }
) {
  const { countryCode, id } = await params
  const country = /^[a-z]{2}$/.test(countryCode) ? countryCode : "us"
  if (CART_ID.test(id)) {
    await setCartId(id)
  }
  const target = `/${country}/cart`
  return new NextResponse(
    `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${target}"><title>Your cart</title><a href="${target}">Open your cart</a>`,
    {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
      },
    }
  )
}
