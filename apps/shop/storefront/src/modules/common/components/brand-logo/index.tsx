// The subdomain cannot reach the landing site's /brand path, so public/brand holds a copy of its logo.svg.
const BrandLogo = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/brand/logo.svg" alt="IHP+ Print Shop" width={53} height={32} />
)

export default BrandLogo
