"use client"

import { useEffect, useState, useRef, type PointerEvent } from "react"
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

const products = ["Business cards", "Notepads", "Wooden coasters"]

function Notepad() {
  return (
    <div className={styles.pad}>
      <div className={styles.paper}>
        <b>Forma ✳</b>
        <span>NOTES</span>
      </div>
      <div className={styles.binding}>
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    </div>
  )
}

function Coasters() {
  return (
    <div className={styles.coasters}>
      {[0, 1, 2].map((i) => (
        <div key={i} className={styles.disc}>
          <div className={styles.stamp}>
            ✳<b>Forma</b>
            <span>COFFEE CLUB</span>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Hero() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [exploring, setExploring] = useState(false)
  const [focused, setFocused] = useState(false)
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduced(query.matches)
    sync()
    query.addEventListener("change", sync)
    return () => query.removeEventListener("change", sync)
  }, [])
  useEffect(() => {
    if (paused || exploring || focused || reduced) return
    const timeout = window.setTimeout(
      () => setActive((active + 1) % products.length),
      7000
    )
    return () => window.clearTimeout(timeout)
  }, [active, paused, exploring, focused, reduced])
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
      setExploring(true)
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
          () => scene.classList.add(styles.held),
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
    setExploring(false)
    scene.classList.remove(styles.tracking, styles.dragging, styles.held)
    scene.style.removeProperty("--x")
    scene.style.removeProperty("--y")
  }

  return (
    <div className={styles.hero}>
      <section>
        <article>
          <small>IHP+ PRINT SHOP</small>
          <h1>
            <span className={styles.names}>
              {products.map((name, i) => (
                <span
                  key={name}
                  aria-hidden={active !== i}
                  className={active === i ? styles.current : undefined}
                >
                  {name},
                </span>
              ))}
            </span>
            <em>your way.</em>
          </h1>
          <a className={styles.cta} href="#how-it-works-heading">
            How it works &nbsp; →
          </a>
        </article>
        <figure data-paused={paused}>
          <div
            className={styles.scene}
            tabIndex={0}
            role="group"
            onFocus={(e) =>
              setFocused(e.currentTarget.matches(":focus-visible"))
            }
            onBlur={() => setFocused(false)}
            aria-label={
              products[active] +
              ". Drag or use left and right arrow keys to rotate."
            }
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
            {products.map((name, i) => (
              <div
                key={name}
                className={styles.slide}
                data-active={active === i}
                aria-hidden="true"
              >
                <div className={styles.model}>
                  {i === 1 ? (
                    <Notepad />
                  ) : i === 2 ? (
                    <Coasters />
                  ) : (
                    <>
                      <div className={styles.block}>
                        {[
                          styles.front,
                          styles.rear,
                          styles.side,
                          styles.side + " " + styles.right,
                        ].map((side) => (
                          <div
                            key={side}
                            className={styles.edge + " " + side}
                          />
                        ))}
                        <Artwork />
                      </div>
                      <div ref={lid} className={styles.lid}>
                        <Artwork />
                        <div className={styles.face + " " + styles.back}>
                          <strong>Forma ✳</strong>Mia Chen &nbsp; / &nbsp; Art
                          Director
                          <br />
                          mia@forma.example
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className={styles.controls}>
            {products.map((name, i) => (
              <button
                key={name}
                type="button"
                aria-label={"Show " + name}
                aria-pressed={active === i}
                onClick={() => setActive(i)}
              />
            ))}
            {!reduced && (
              <button
                type="button"
                aria-label={paused ? "Resume slideshow" : "Pause slideshow"}
                onClick={() => setPaused(!paused)}
              >
                {paused ? "▶" : "Ⅱ"}
              </button>
            )}
          </div>
        </figure>
      </section>
    </div>
  )
}
