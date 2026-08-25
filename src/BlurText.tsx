"use client"

import { motion, useReducedMotion } from "motion/react"
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react"

type BlurSnapshot = {
  filter: string
  opacity: number
  y: number
}

type BlurTextProps = {
  text?: string
  delay?: number
  className?: string
  animateBy?: "words" | "characters"
  direction?: "top" | "bottom"
  threshold?: number
  rootMargin?: string
  animationFrom?: BlurSnapshot
  animationTo?: BlurSnapshot[]
  easing?: (value: number) => number
  onAnimationComplete?: () => void
  stepDuration?: number
  startDelay?: number
  wrap?: boolean
}

function buildKeyframes(from: BlurSnapshot, steps: BlurSnapshot[]) {
  return {
    filter: [from.filter, ...steps.map((step) => step.filter)],
    opacity: [from.opacity, ...steps.map((step) => step.opacity)],
    y: [from.y, ...steps.map((step) => step.y)],
  }
}

export function BlurText({
  text = "",
  delay = 200,
  className = "",
  animateBy = "words",
  direction = "top",
  threshold = 0.1,
  rootMargin = "0px",
  animationFrom,
  animationTo,
  easing = (value) => value,
  onAnimationComplete,
  stepDuration = 0.35,
  startDelay = 0,
  wrap = false,
}: BlurTextProps) {
  const segments = useMemo(
    () => (animateBy === "words" ? text.split(" ") : Array.from(text)),
    [animateBy, text],
  )
  const [inView, setInView] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const element = ref.current
    if (!element) return

    if (reduceMotion) {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.unobserve(element)
        }
      },
      { threshold, rootMargin },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [reduceMotion, rootMargin, threshold])

  const defaultFrom = useMemo<BlurSnapshot>(
    () => ({
      filter: "blur(10px)",
      opacity: 0,
      y: direction === "top" ? -50 : 50,
    }),
    [direction],
  )

  const defaultTo = useMemo<BlurSnapshot[]>(
    () => [
      {
        filter: "blur(5px)",
        opacity: 0.5,
        y: direction === "top" ? 5 : -5,
      },
      { filter: "blur(0px)", opacity: 1, y: 0 },
    ],
    [direction],
  )

  const fromSnapshot = animationFrom ?? defaultFrom
  const toSnapshots = animationTo ?? defaultTo
  const finalSnapshot = toSnapshots.at(-1) ?? fromSnapshot
  const stepCount = toSnapshots.length + 1
  const totalDuration = stepDuration * (stepCount - 1)
  const times = Array.from(
    { length: stepCount },
    (_, index) => (stepCount === 1 ? 0 : index / (stepCount - 1)),
  )
  const keyframes = buildKeyframes(fromSnapshot, toSnapshots)

  return (
    <span
      ref={ref}
      className={className}
      aria-label={text}
      style={{
        display: "inline-flex",
        flexWrap: wrap ? "wrap" : "nowrap",
        maxWidth: "100%",
      }}
    >
      {segments.map((segment, index) => (
        <motion.span
          aria-hidden="true"
          key={`${segment}-${index}`}
          initial={reduceMotion ? finalSnapshot : fromSnapshot}
          animate={
            reduceMotion
              ? finalSnapshot
              : inView
                ? keyframes
                : fromSnapshot
          }
          transition={{
            duration: reduceMotion ? 0 : totalDuration,
            times,
            delay: reduceMotion ? 0 : (startDelay + index * delay) / 1000,
            ease: easing,
          }}
          onAnimationComplete={
            index === segments.length - 1 ? onAnimationComplete : undefined
          }
          style={
            {
              display: "inline-block",
              willChange: reduceMotion
                ? "auto"
                : "transform, filter, opacity",
            } as CSSProperties
          }
        >
          {segment === " " ? "\u00A0" : segment}
          {animateBy === "words" && index < segments.length - 1 && "\u00A0"}
        </motion.span>
      ))}
    </span>
  )
}
