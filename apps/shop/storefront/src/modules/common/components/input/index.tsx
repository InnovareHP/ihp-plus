import React, { useEffect, useId, useImperativeHandle, useState } from "react"

import Eye from "@modules/common/icons/eye"
import EyeOff from "@modules/common/icons/eye-off"

type InputProps = Omit<
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
  "placeholder"
> & {
  label: string
  errors?: Record<string, unknown>
  touched?: Record<string, unknown>
  name: string
  topLabel?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ type, name, label, touched, required, topLabel, ...props }, ref) => {
    // The label pointed at `name`, which no input carried as an id, so fields had no accessible name.
    const generatedId = useId()
    const inputId = props.id ?? generatedId
    const inputRef = React.useRef<HTMLInputElement>(null)
    const [showPassword, setShowPassword] = useState(false)
    const [inputType, setInputType] = useState(type)

    useEffect(() => {
      if (type === "password" && showPassword) {
        setInputType("text")
      }

      if (type === "password" && !showPassword) {
        setInputType("password")
      }
    }, [type, showPassword])

    useImperativeHandle(ref, () => inputRef.current!)

    return (
      <div className="flex w-full flex-col">
        {topLabel && (
          <span className="mb-2 text-sm font-medium text-ink">{topLabel}</span>
        )}
        <div className="relative z-0 flex w-full text-sm">
          <input
            type={inputType}
            name={name}
            placeholder=" "
            required={required}
            className={[
              "mt-0 block h-11 w-full appearance-none rounded-base border border-ink bg-white px-4 pb-1 pt-4 text-sm text-ink transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 aria-[invalid=true]:border-rose-600 motion-reduce:transition-none",
              type === "password" ? "pr-12" : "",
            ].join(" ")}
            {...props}
            id={inputId}
            ref={inputRef}
          />
          <label
            htmlFor={inputId}
            onClick={() => inputRef.current?.focus()}
            className="absolute top-3 mx-3 flex items-center justify-center px-1 text-ink-muted transition-all duration-300 motion-reduce:transition-none"
          >
            {label}
            {required && (
              <span aria-hidden="true" className="text-rose-700">
                *
              </span>
            )}
          </label>
          {type === "password" && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-base text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 motion-reduce:transition-none"
            >
              {showPassword ? <Eye /> : <EyeOff />}
            </button>
          )}
        </div>
      </div>
    )
  }
)

Input.displayName = "Input"

export default Input
