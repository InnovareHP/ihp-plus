"use client"

import { useEffect, useRef, type PointerEvent } from "react"
import styles from "./hero.module.css"

function Artwork() {
  return (
    <div className={styles.face}>
      <svg viewBox="0 0 700 400" fill="currentColor">
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          transform="translate(577 207)"
        >
          {Array.from({ length: 42 }, (_, i) => (
            <ellipse
              key={i}
              rx="84"
              ry="195"
              cx="55"
              transform={`rotate(${i * 4.5})`}
            />
          ))}
        </g>
        <text
          x="36"
          y="135"
          fontFamily="Arial"
          fontWeight="bold"
          fontSize="117"
          letterSpacing="-11"
        >
          Forma
        </text>
        <text x="46" y="350" fontFamily="Arial" fontSize="19" letterSpacing="5">
          DESIGN STUDIO
        </text>
      </svg>
    </div>
  )
}

export default function Hero() {
  const angle = useRef(-24)
  const start = useRef(0)
  const lid = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function rotate(scene: HTMLDivElement, value: number) {
    angle.current = value
    scene.style.setProperty("--spin", value + "deg")
  }

  function track(e: PointerEvent<HTMLDivElement>) {
    const scene = e.currentTarget
    if (!scene.classList.contains(styles.tracking)) {
      scene.classList.add(styles.tracking)
      // Let a flip finish before pausing so the artwork stays visible.
      const motion = lid.current
        ?.getAnimations()
        .find((a) => "animationName" in a)
      if (motion) {
        const timing = motion.effect?.getComputedTiming()
        const progress = timing?.progress ?? 0
        const end =
          progress > 0.2 && progress < 0.45
            ? 0.45
            : progress > 0.62 && progress < 0.88
              ? 0.88
              : progress
        timer.current = window.setTimeout(
          () => motion.pause(),
          (end - progress) * Number(timing?.duration)
        )
      }
    }
    const rect = scene.getBoundingClientRect()
    const normalized = (v: number) =>
      String(Math.max(-1, Math.min(1, 2 * v - 1)))
    scene.style.setProperty(
      "--x",
      normalized((e.clientX - rect.left) / rect.width)
    )
    scene.style.setProperty(
      "--y",
      normalized((e.clientY - rect.top) / rect.height)
    )
  }

  function reset(scene: HTMLDivElement) {
    window.clearTimeout(timer.current)
    scene.classList.remove(styles.tracking, styles.dragging)
    scene.style.removeProperty("--x")
    scene.style.removeProperty("--y")
    lid.current
      ?.getAnimations()
      .find((a) => "animationName" in a)
      ?.play()
  }

  return (
    <div className={styles.hero}>
      <section>
        <article>
          <small>IHP+ PRINT SHOP</small>
          <h1>
            Business cards,
            <br />
            <em>your way.</em>
          </h1>
          <a className={styles.cta} href="#how-it-works-heading">
            How it works &nbsp; →
          </a>
        </article>
        <figure>
          <div
            className={styles.scene}
            tabIndex={0}
            role="group"
            aria-label="Business card stack. Drag or use left and right arrow keys to rotate."
            onPointerDown={(e) => {
              if (!e.isPrimary) return
              e.currentTarget.setPointerCapture(e.pointerId)
              start.current = e.clientX - angle.current
              e.currentTarget.classList.add(styles.dragging)
              track(e)
            }}
            onPointerMove={(e) => {
              if (!e.isPrimary) return
              const scene = e.currentTarget
              const dragging = scene.hasPointerCapture(e.pointerId)
              if (dragging) rotate(scene, e.clientX - start.current)
              if (e.pointerType !== "touch" || dragging) track(e)
            }}
            onPointerLeave={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId))
                reset(e.currentTarget)
            }}
            onLostPointerCapture={(e) => {
              const scene = e.currentTarget
              scene.classList.remove(styles.dragging)
              if (e.pointerType === "touch" || !scene.matches(":hover"))
                reset(scene)
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault()
                rotate(
                  e.currentTarget,
                  angle.current + (e.key === "ArrowLeft" ? -15 : 15)
                )
              }
            }}
          >
            <div className={styles.model} aria-hidden="true">
              <div className={styles.block}>
                {[
                  styles.front,
                  styles.rear,
                  styles.side,
                  styles.side + " " + styles.right,
                ].map((side) => (
                  <div key={side} className={styles.edge + " " + side} />
                ))}
                <Artwork />
              </div>
              <div ref={lid} className={styles.lid}>
                <Artwork />
                <div className={styles.face + " " + styles.back}>
                  <strong>Forma ✳</strong>Mia Chen &nbsp; / &nbsp; Art Director
                  <br />
                  mia@forma.example
                </div>
              </div>
            </div>
          </div>
        </figure>
      </section>
    </div>
  )
}
