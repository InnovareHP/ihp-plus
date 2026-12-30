"use client"

import TrackView from "@modules/common/components/track-view"
import { useSearchParams } from "next/navigation"

const STEPS = ["address", "delivery", "payment", "review"]

/** Reports each checkout step reached, so the step that loses shoppers shows up. */
export default function StepTracker() {
  const step = useSearchParams().get("step") ?? ""
  if (!STEPS.includes(step)) return null
  return (
    <TrackView event="shop.checkout.step_viewed" name="step" value={step} />
  )
}
