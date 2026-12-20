import * as React from "react"
import { cn } from "../lib/utils.js"

/**
 * A ring that fills clockwise from the top, for showing a share of something in the space of an
 * icon: a quota used, a task's progress. It takes the current text color.
 *
 * With an `aria-label` or `aria-labelledby` it is announced as a progress bar. Without one it is
 * hidden from assistive technology, for use inside a control that already states the value.
 */
function ProgressRing({
  value,
  max = 100,
  strokeWidth = 2.5,
  className,
  ...props
}: Omit<React.ComponentProps<"svg">, "children" | "strokeWidth"> & {
  /** The current value, from 0 to `max`. */
  value: number
  max?: number
  /** The ring's thickness, in units of its 20-unit box. */
  strokeWidth?: number
}) {
  const radius = 10 - strokeWidth / 2 - 0.75
  const circumference = 2 * Math.PI * radius
  const share = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0
  const labelled = props["aria-label"] != null || props["aria-labelledby"] != null

  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      data-slot="progress-ring"
      className={cn("size-5 shrink-0", className)}
      {...(labelled
        ? {
            role: "progressbar",
            "aria-valuemin": 0,
            "aria-valuemax": max,
            "aria-valuenow": Math.min(Math.max(value, 0), max),
          }
        : { "aria-hidden": true })}
      {...props}
    >
      <g transform="rotate(-90 10 10)" stroke="currentColor" strokeWidth={strokeWidth}>
        <circle data-slot="progress-ring-track" cx="10" cy="10" r={radius} strokeOpacity={0.2} />
        {share > 0 ? (
          <circle
            data-slot="progress-ring-indicator"
            cx="10"
            cy="10"
            r={radius}
            strokeLinecap="round"
            strokeDasharray={`${circumference * share} ${circumference}`}
          />
        ) : null}
      </g>
    </svg>
  )
}

export { ProgressRing }
