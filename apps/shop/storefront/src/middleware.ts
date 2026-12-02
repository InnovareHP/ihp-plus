import { HttpTypes } from "@medusajs/types"
import { NextRequest, NextResponse } from "next/server"

// Same default as lib/config.ts, so local dev works without the variable.
const BACKEND_URL = process.env.MEDUSA_BACKEND_URL || "http://localhost:9100"
const PUBLISHABLE_API_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
const DEFAULT_REGION = process.env.NEXT_PUBLIC_DEFAULT_REGION || "us"

// Short TTL so a region added or removed in Medusa reaches shoppers within a minute.
const REGION_TTL_MS = 60 * 1000

const regionMapCache = {
  regionMap: new Map<string, HttpTypes.StoreRegion>(),
  regionMapUpdated: 0,
}

async function getRegionMap(cacheId: string) {
  if (
    regionMapCache.regionMap.size &&
    regionMapCache.regionMapUpdated > Date.now() - REGION_TTL_MS
  ) {
    return regionMapCache.regionMap
  }

  // Fetch regions from Medusa. We can't use the JS client here because middleware is running on Edge and the client needs a Node environment.
  const { regions } = await fetch(`${BACKEND_URL}/store/regions`, {
    headers: {
      "x-publishable-api-key": PUBLISHABLE_API_KEY!,
    },
    next: {
      revalidate: REGION_TTL_MS / 1000,
      tags: [`regions-${cacheId}`],
    },
    cache: "force-cache",
  }).then(async (response) => {
    const json = await response.json()

    if (!response.ok) {
      throw new Error(json.message)
    }

    return json
  })

  if (!regions?.length) {
    throw new Error(`No regions returned by ${BACKEND_URL}/store/regions`)
  }

  // Rebuilt from scratch so a deleted region or moved country does not linger.
  const regionMap = new Map<string, HttpTypes.StoreRegion>()
  regions.forEach((region: HttpTypes.StoreRegion) => {
    region.countries?.forEach((c) => {
      if (c.iso_2) regionMap.set(c.iso_2, region)
    })
  })

  regionMapCache.regionMap = regionMap
  regionMapCache.regionMapUpdated = Date.now()

  return regionMap
}

const unavailable = () =>
  new NextResponse(
    "The shop is temporarily unavailable. Please try again in a few minutes.",
    { status: 503, headers: { "Retry-After": "60" } }
  )

/**
 * Fetches regions from Medusa and sets the region cookie.
 * @param request
 * @param response
 */
async function getCountryCode(
  request: NextRequest,
  regionMap: Map<string, HttpTypes.StoreRegion | number>
) {
  try {
    let countryCode

    const geoCountryCode = (
      request.headers.get("x-vercel-ip-country") ??
      request.headers.get("cf-ipcountry") ??
      request.headers.get("x-country-code")
    )?.toLowerCase()

    const urlCountryCode = request.nextUrl.pathname.split("/")[1]?.toLowerCase()

    if (urlCountryCode && regionMap.has(urlCountryCode)) {
      countryCode = urlCountryCode
    } else if (geoCountryCode && regionMap.has(geoCountryCode)) {
      countryCode = geoCountryCode
    } else if (regionMap.has(DEFAULT_REGION)) {
      countryCode = DEFAULT_REGION
    } else if (regionMap.keys().next().value) {
      countryCode = regionMap.keys().next().value
    }

    return countryCode
  } catch (error) {
    console.error("Middleware: could not resolve the country code", error)
  }
}

/**
 * Middleware to handle region selection.
 */
export async function middleware(request: NextRequest) {
  let redirectUrl = request.nextUrl.href

  let response = NextResponse.redirect(redirectUrl, 307)

  let cacheIdCookie = request.cookies.get("_medusa_cache_id")

  let cacheId = cacheIdCookie?.value || crypto.randomUUID()

  let regionMap: Map<string, HttpTypes.StoreRegion>
  try {
    regionMap = await getRegionMap(cacheId)
  } catch (error) {
    console.error(
      `Middleware: could not load regions from ${BACKEND_URL}; check MEDUSA_BACKEND_URL, the publishable key, and that regions have countries.`,
      error
    )
    return unavailable()
  }

  const countryCode = regionMap && (await getCountryCode(request, regionMap))

  const urlHasCountryCode =
    countryCode && request.nextUrl.pathname.split("/")[1] === countryCode

  // if one of the country codes is in the url and the cache id is set, return next
  if (urlHasCountryCode && cacheIdCookie) {
    return NextResponse.next()
  }

  // if one of the country codes is in the url and the cache id is not set, set the cache id and redirect
  if (urlHasCountryCode && !cacheIdCookie) {
    response.cookies.set("_medusa_cache_id", cacheId, {
      maxAge: 60 * 60 * 24,
    })

    return response
  }

  // check if the url is a static asset
  if (request.nextUrl.pathname.includes(".")) {
    return NextResponse.next()
  }

  const redirectPath =
    request.nextUrl.pathname === "/" ? "" : request.nextUrl.pathname

  const queryString = request.nextUrl.search ? request.nextUrl.search : ""

  // If no country code is set, we redirect to the relevant region.
  if (!urlHasCountryCode && countryCode) {
    redirectUrl = `${request.nextUrl.origin}/${countryCode}${redirectPath}${queryString}`
    response = NextResponse.redirect(`${redirectUrl}`, 307)
  } else if (!urlHasCountryCode && !countryCode) {
    console.error("Middleware: no Medusa region has any countries")
    return unavailable()
  }

  return response
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|images|assets|png|svg|jpg|jpeg|gif|webp).*)",
  ],
}
