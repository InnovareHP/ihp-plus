/* eslint-disable @next/next/no-img-element */
import Image from "next/image"
import type { ReactNode } from "react"

export interface StepRowProps {
  number: number
  title: string
  body: string
  points: ReactNode[]
  image: { src: string; alt: string }
  imageFirst?: boolean
}

export default function StepRow({
  number,
  title,
  body,
  points,
  image,
  imageFirst,
}: StepRowProps) {
  return (
    <li
      className={[
        "grid grid-cols-1 items-center gap-8",
        imageFirst
          ? "small:grid-cols-[419px_1fr] small:gap-x-[77px]"
          : "small:grid-cols-[1fr_419px]",
      ].join(" ")}
    >
      <div
        className={["flex flex-col", imageFirst ? "small:order-last" : ""].join(
          " "
        )}
      >
        <h2 className="flex items-center gap-x-5">
          <span className="relative flex h-[60px] w-[61.337px] shrink-0 items-center justify-center">
            <img
              src="/shop/how-it-works/step-circle.svg"
              alt=""
              width={61.337}
              height={60}
              className="absolute inset-0"
            />
            <span className="relative font-display text-[40px] font-medium leading-[50px] text-mint-300">
              <span className="sr-only">{`Step ${number}:`}</span>
              <span aria-hidden="true">{number}</span>
            </span>
          </span>{" "}
          <span className="font-display text-[36px] font-semibold leading-none text-ink small:text-[48px]">
            {title}
          </span>
        </h2>
        <p className="mt-6 max-w-[549px] text-base text-ink small:text-xl">
          {body}
        </p>
        <ul className="mt-6 flex flex-col gap-y-[13px]">
          {points.map((point, index) => (
            <li
              key={index}
              className="flex items-start gap-x-[14px] text-base text-ink-muted"
            >
              <span className="flex size-[23px] shrink-0 items-center justify-center rounded-[5px] bg-mint-300">
                <img
                  src="/shop/how-it-works/check.svg"
                  alt=""
                  width={14}
                  height={11}
                />
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative aspect-[419/247] w-full max-w-[419px] overflow-hidden rounded-[10px] bg-ui-bg-subtle">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(max-width: 1024px) 100vw, 419px"
          className="object-cover"
        />
      </div>
    </li>
  )
}
