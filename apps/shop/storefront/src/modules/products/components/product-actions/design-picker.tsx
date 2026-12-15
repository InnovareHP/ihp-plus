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
                ? { ...f, url: stored.url, warnings: stored.warnings }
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

  return (
    <fieldset className="min-w-0 flex flex-col gap-y-4" disabled={disabled}>
      <legend className="text-small-regular text-ui-fg-base mb-3">
        Your design
      </legend>
      <div className="grid grid-cols-1 small:grid-cols-2 gap-2">
        {CHOICES.map((choice) => (
          <label
            key={choice.kind}
            className={clx(
              "flex items-start gap-x-3 rounded-rounded border p-3 cursor-pointer",
              value.kind === choice.kind
                ? "border-ui-border-interactive"
                : "border-ui-border-base"
            )}
          >
            <input
              type="radio"
              name={`${id}-kind`}
              className="mt-1"
              checked={value.kind === choice.kind}
              onChange={() =>
                onChange((prev) => ({ ...prev, kind: choice.kind }))
              }
            />
            <span className="flex flex-col">
              <span className="text-small-semi text-ui-fg-base">
                {choice.title}
              </span>
              <span className="text-small-regular text-ui-fg-subtle">
                {choice.detail}
                {choice.kind === "request" && designFee
                  ? ` Adds ${designFee} per design.`
                  : ""}
              </span>
            </span>
          </label>
        ))}
      </div>

      {isRequest && (
        <div className="flex flex-col gap-y-1">
          <label htmlFor={`${id}-brief`} className="text-small-regular">
            What should we design?
          </label>
          <p
            id={`${id}-brief-help`}
            className="text-small-regular text-ui-fg-subtle"
          >
            Include the wording, colors and any style you like.
          </p>
          <textarea
            id={`${id}-brief`}
            rows={4}
            maxLength={BRIEF_MAX}
            minLength={BRIEF_MIN}
            required
            aria-required
            aria-describedby={`${id}-brief-help`}
            className="rounded-rounded border border-ui-border-base p-2 text-small-regular bg-ui-bg-field"
            value={value.brief}
            onChange={(event) =>
              onChange((prev) => ({ ...prev, brief: event.target.value }))
            }
          />
        </div>
      )}

      <div className="flex flex-col gap-y-1">
        <label htmlFor={`${id}-files`} className="text-small-regular">
          {isRequest ? "Logo or photos to use (optional)" : "Design files"}
        </label>
        <input
          id={`${id}-files`}
          type="file"
          multiple
          accept={ARTWORK_ACCEPT}
          disabled={disabled || value.files.length >= MAX_ARTWORK_FILES}
          aria-describedby={`${id}-files-help`}
          className="w-full min-w-0 text-small-regular file:mr-3 file:rounded-rounded file:border file:border-ui-border-base file:bg-ui-bg-subtle file:px-4 file:py-2 file:cursor-pointer"
          onChange={(event) => {
            addFiles(event.target.files)
            event.target.value = ""
          }}
        />
        <p
          id={`${id}-files-help`}
          className="text-small-regular text-ui-fg-subtle"
        >
          Up to {MAX_ARTWORK_FILES} files.
        </p>
        {value.files.length > 0 && (
          <ul className="flex flex-col gap-y-1" aria-live="polite">
            {value.files.map((file) => (
              <li key={file.key} className="flex flex-col text-small-regular">
                <span className="flex items-center justify-between gap-x-2">
                  <span className="truncate">
                    {file.name}
                    <span
                      className={clx(
                        "ml-2",
                        file.error ? "text-ui-fg-error" : "text-ui-fg-subtle"
                      )}
                    >
                      {file.error ?? (file.url ? "Uploaded" : "Uploading…")}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="underline text-ui-fg-subtle"
                    onClick={() => removeFile(file.key)}
                    aria-label={`Remove ${file.name}`}
                  >
                    Remove
                  </button>
                </span>
                {file.warnings?.map((warning) => (
                  <span key={warning} className="text-ui-fg-subtle">
                    ⚠ {warning}
                  </span>
                ))}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-col gap-y-1">
        <label htmlFor={`${id}-link`} className="text-small-regular">
          {isRequest
            ? "Link to your logo or references (optional)"
            : "Or paste a link to your design"}
        </label>
        <p
          id={`${id}-link-help`}
          className="text-small-regular text-ui-fg-subtle"
        >
          A share link from Canva, Google Drive, Dropbox or similar. Set it so
          anyone with the link can view it.
        </p>
        <input
          id={`${id}-link`}
          type="url"
          inputMode="url"
          autoComplete="url"
          placeholder="https://"
          maxLength={LINK_MAX}
          aria-describedby={`${id}-link-help${
            linkInvalid ? ` ${id}-link-error` : ""
          }`}
          aria-invalid={linkInvalid}
          className="rounded-rounded border border-ui-border-base p-2 text-small-regular bg-ui-bg-field"
          value={value.link}
          onChange={(event) =>
            onChange((prev) => ({ ...prev, link: event.target.value }))
          }
        />
        {linkInvalid && (
          <p
            id={`${id}-link-error`}
            role="alert"
            className="text-small-regular text-ui-fg-error"
          >
            Paste the full link, starting with https://.
          </p>
        )}
      </div>
    </fieldset>
  )
}
