import CtaBanner from "@modules/common/components/cta-banner"
import DesignFaq from "@modules/design-service/components/faq"
import DesignHero from "@modules/design-service/components/hero"
import ProcessSteps from "@modules/design-service/components/process-steps"
import WhatToSend from "@modules/design-service/components/what-to-send"
import WhatYouGet from "@modules/design-service/components/what-you-get"
import WhyPrint from "@modules/design-service/components/why-print"

export default function DesignServiceTemplate() {
  return (
    <>
      <DesignHero />
      <WhyPrint />
      <WhatYouGet />
      <ProcessSteps />
      <WhatToSend />
      <DesignFaq />
      <CtaBanner
        id="design-cta-heading"
        heading="Got an idea? Let's make it real."
        body="Tell us your idea. Our creative team will design it, and you'll approve it before we print."
        href="/store"
        label="Start my design"
      />
    </>
  )
}
