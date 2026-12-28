"use client"

import {
  ARTWORK_ACCEPT,
  BRIEF_MAX,
  BRIEF_MIN,
  DesignDraft,
  DesignKind,
  isShareLink,
  LINK_MAX,
  MAX_ARTWORK_FILES,
  uploadArtwork,
} from "@lib/util/design"
import { clx } from "@medusajs/ui"
import { Dispatch, SetStateAction, useId } from "react"

type DesignPickerProps = {
  value: DesignDraft
  onChange: Dispatch<SetStateAction<DesignDraft>>
  disabled?: boolean
  designFee?: string | null
}

const CHOICES: { kind: DesignKind; title: string; detail: string }[] = [
  {
    kind: "upload",
    title: "Upload your design",
    detail: "Print-ready PDF, AI, EPS, PSD, PNG, JPG or TIFF, up to 50 MB.",
  },
  {
    kind: "request",
    title: "Have us design it",
    detail: "Send a brief and our team will create the artwork.",
  },
]

export default function DesignPicker({
  value,
  onChange,
  disabled,
  designFee,
}: DesignPickerProps) {
  const id = useId()
  const isRequest = value.kind === "request"
  const link = value.link.trim()
  const linkInvalid = !!link && !isShareLink(link)

  const addFiles = (list: FileList | null) => {
    const room = MAX_ARTWORK_FILES - value.files.length
    const picked = Array.from(list ?? []).slice(0, Math.max(room, 0))
    for (const file of picked) {
      const key = crypto.randomUUID()
      onChange((prev) => ({
        ...prev,
        files: [...prev.files, { key, name: file.name }],
      }))
      uploadArtwork(file).then(
        (stored) =>
          onChange((prev) => ({
            ...prev,
            files: prev.files.map((f) =>
              f.key === key
                ? {
                    ...f,
                    url: stored.url,
                    stored: stored.key,
                    warnings: stored.warnings,
                  }
                : f
            ),
          })),
        (error: Error) =>
          onChange((prev) => ({
            ...prev,
            files: prev.files.map((f) =>
              f.key === key ? { ...f, error: error.message } : f
            ),
          }))
      )
    }
  }

  const removeFile = (key: string) =>
    onChange((prev) => ({
      ...prev,
      files: prev.files.filter((f) => f.key !== key),
    }))

  const fieldClass =
    "w-full rounded-[10px] border border-[#d9d9d9] bg-white px-4 py-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
  const labelClass = "text-base font-semibold leading-[23px] text-ink"
  const helpClass = "text-sm leading-[23px] text-ink-muted"

  const uploader = (
    <div className="flex flex-col gap-y-2">
      <span className="flex flex-col">
        <span className={labelClass} id={`${id}-files-label`}>
          {isRequest ? "Got a logo? Drop it here." : "Your design files"}
        </span>
        <span id={`${id}-files-help`} className={helpClass}>
          {isRequest
            ? "Vector (AI, EPS, SVG, PDF) is best. A PNG works too."
            : "Print-ready PDF, AI, EPS, PSD, PNG, JPG or TIFF."}{" "}
          Up to {MAX_ARTWORK_FILES} files.
        </span>
      </span>
      {/* The file input stays focusable inside its styled drop box. */}
      <label className="relative flex min-h-[55px] cursor-pointer items-center justify-center gap-x-[10px] rounded-base border border-dashed border-brand-600 bg-canvas px-4 text-sm font-medium text-ink has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-600 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/shop/product/icon-upload.svg"
          alt=""
          width={19}
          height={20}
        />
        {isRequest ? "Upload your logo" : "Upload your design"}
        <input
          id={`${id}-files`}
          type="file"
          multiple
          accept={ARTWORK_ACCEPT}
          disabled={disabled || value.files.length >= MAX_ARTWORK_FILES}
          aria-labelledby={`${id}-files-label`}
          aria-describedby={`${id}-files-help`}
          className="sr-only"
          onChange={(event) => {
            addFiles(event.target.files)
            event.target.value = ""
          }}
        />
      </label>
      {value.files.length > 0 && (
        <ul className="flex flex-col gap-y-1 text-sm" aria-live="polite">
          {value.files.map((file) => (
            <li key={file.key} className="flex flex-col">
              <span className="flex items-center justify-between gap-x-2">
                <span className="truncate text-ink">
                  {file.name}
                  <span
                    className={clx(
                      "ml-2",
                      file.error ? "text-ui-fg-error" : "text-ink-muted"
                    )}
                  >
                    {file.error ?? (file.url ? "Uploaded" : "Uploading…")}
                  </span>
                </span>
                <button
                  type="button"
                  className="rounded-soft text-ink-muted underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                  onClick={() => removeFile(file.key)}
                  aria-label={`Remove ${file.name}`}
                >
                  Remove
                </button>
              </span>
              {file.warnings?.map((warning) => (
                <span key={warning} className="text-ink-muted">
                  ⚠ {warning}
                </span>
              ))}
            </li>
          ))}
        </ul>
      )}
    </div>
  )

  const linkField = (
    <div className="flex flex-col gap-y-2">
      <span className="flex flex-col">
        <label htmlFor={`${id}-link`} className={labelClass}>
          {isRequest
            ? "Seen something you love?"
            : "Or paste a link to your design"}
        </label>
        <span id={`${id}-link-help`} className={helpClass}>
          {isRequest
            ? "Share a link to examples of the look you want, or to your logo."
            : "A share link from Canva, Google Drive, OneDrive or similar."}{" "}
          Set it so anyone with the link can view it.
        </span>
      </span>
      <input
        id={`${id}-link`}
        type="url"
        inputMode="url"
        autoComplete="url"
        placeholder="Paste a link (Canva, Google Drive, OneDrive or any site)"
        maxLength={LINK_MAX}
        aria-describedby={`${id}-link-help${
          linkInvalid ? ` ${id}-link-error` : ""
        }`}
        aria-invalid={linkInvalid}
        className={fieldClass}
        value={value.link}
        onChange={(event) =>
          onChange((prev) => ({ ...prev, link: event.target.value }))
        }
      />
      {linkInvalid && (
        <p
          id={`${id}-link-error`}
          role="alert"
          className="text-sm text-ui-fg-error"
        >
          Paste the full link, starting with https://.
        </p>
      )}
    </div>
  )

  return (
    <fieldset
      className="flex min-w-0 flex-col gap-y-6 small:gap-y-9"
      disabled={disabled}
    >
      <legend className="mb-2 text-base font-semibold text-ink small:mb-4">
        Design
        <span aria-hidden="true" className="ml-[3px] text-[#f03e3e]">
          *
        </span>
      </legend>
      <div className="grid grid-cols-1 gap-[19px] xsmall:grid-cols-2">
        {CHOICES.map((choice) => {
          const selected = value.kind === choice.kind
          return (
            <label
              key={choice.kind}
              className={clx(
                "flex min-h-[103px] cursor-pointer items-start gap-x-2 rounded-[10px] p-5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-600 has-[:focus-visible]:ring-offset-2",
                selected
                  ? "border-2 border-brand-600 bg-canvas"
                  : "border border-[#d9d9d9] bg-white"
              )}
            >
              <input
                type="radio"
                name={`${id}-kind`}
                className="mt-0 size-5 shrink-0 accent-brand-600 focus-visible:outline-none"
                checked={selected}
                onChange={() =>
                  onChange((prev) => ({ ...prev, kind: choice.kind }))
                }
              />
              <span className="flex flex-col gap-y-1">
                <span className="text-sm font-semibold leading-5 text-black">
                  {choice.title}
                </span>
                <span className="text-xs text-ink-muted">
                  {choice.detail}
                  {choice.kind === "request" && designFee
                    ? ` Adds ${designFee} per design.`
                    : ""}
                </span>
              </span>
            </label>
          )
        })}
      </div>

      {isRequest ? (
        <div className="flex flex-col gap-y-[30px] rounded-[10px] border border-[#d9d9d9] p-5 small:px-[26px] small:py-10">
          <div className="flex flex-col gap-y-3">
            <h2 className="font-display text-[32px] font-semibold leading-[25px] tracking-[-0.01em] text-ink">
              Tell us what you&apos;re picturing.
            </h2>
            <p className="text-sm text-ink">
              The more you share, the closer our first draft gets. Don&apos;t
              have it all? Send what you have.
            </p>
          </div>
          {uploader}
          <div className="flex flex-col gap-y-2">
            <span className="flex flex-col">
              <label htmlFor={`${id}-brief`} className={labelClass}>
                What should it say?
              </label>
              <span id={`${id}-brief-help`} className={helpClass}>
                Headlines, services and contact details, plus the colors that
                say &ldquo;you&rdquo; (hex codes or just &ldquo;navy and
                gold&rdquo;).
              </span>
            </span>
            <textarea
              id={`${id}-brief`}
              rows={5}
              maxLength={BRIEF_MAX}
              minLength={BRIEF_MIN}
              required
              aria-required
              aria-describedby={`${id}-brief-help`}
              className={fieldClass}
              value={value.brief}
              onChange={(event) =>
                onChange((prev) => ({ ...prev, brief: event.target.value }))
              }
            />
          </div>
          {linkField}
          <div className="flex flex-col gap-y-2 rounded-[10px] border border-brand-100 bg-canvas px-6 py-4">
            <h3 className="text-base font-semibold leading-[23px] text-ink">
              Here&apos;s what happens next
            </h3>
            <ol className="flex list-inside list-decimal flex-col gap-y-1 text-xs text-ink-muted">
              <li>A designer from our creative team starts on your brief.</li>
              <li>You get a digital proof. Revisions are included.</li>
              <li>We print only after you approve.</li>
            </ol>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-y-6">
          {uploader}
          {linkField}
        </div>
      )}
    </fieldset>
  )
}
