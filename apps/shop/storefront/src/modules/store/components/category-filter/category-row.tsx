"use client"

import { type ReactNode, useEffect, useRef } from "react"

export interface CategoryRowProps {
  /** The category being shown, so the row moves again when it changes. */
  current: string | null
  children: ReactNode
}

/** One swipeable row on phones, whose faded edges replace the scrollbar as the hint that there is more. */
export default function CategoryRow({ current, children }: CategoryRowProps) {
  const row = useRef<HTMLUListElement>(null)

  // Synchronizes the browser's scroll position, moving only the row because scrollIntoView could also move the page.
  useEffect(() => {
    const list = row.current
    const active = list?.querySelector('[aria-current="page"]')
    if (!list || !active) return
    const listBox = list.getBoundingClientRect()
    const box = active.getBoundingClientRect()
    list.scrollLeft +=
      box.left + box.width / 2 - (listBox.left + listBox.width / 2)
  }, [current])

  return (
    <ul
      ref={row}
      className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6 py-1 [mask-image:linear-gradient(to_right,transparent,#000_24px,#000_calc(100%-24px),transparent)] small:mx-0 small:[mask-image:none] small:flex-wrap small:overflow-visible small:px-0"
    >
      {children}
    </ul>
  )
}
