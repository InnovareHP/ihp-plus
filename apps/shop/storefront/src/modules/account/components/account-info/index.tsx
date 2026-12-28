import { Disclosure } from "@headlessui/react"
import { clx } from "@medusajs/ui"
import { useEffect, useId } from "react"

import useToggleState from "@lib/hooks/use-toggle-state"

import AccountSubmitButton from "../account-button/submit-button"
import { accountTextButton } from "../account-button/styles"

type AccountInfoProps = {
  label: string
  currentInfo: string | React.ReactNode
  isSuccess?: boolean
  isError?: boolean
  errorMessage?: string
  clearState: () => void
  children?: React.ReactNode
  "data-testid"?: string
}

const panel =
  "overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out motion-reduce:transition-none"

const AccountInfo = ({
  label,
  currentInfo,
  isSuccess,
  isError,
  clearState,
  errorMessage = "An error occurred, please try again",
  children,
  "data-testid": dataTestid,
}: AccountInfoProps) => {
  const { state, close, toggle } = useToggleState()
  const editorId = useId()

  const handleToggle = () => {
    clearState()
    setTimeout(() => toggle(), 100)
  }

  useEffect(() => {
    if (isSuccess) {
      close()
    }
  }, [isSuccess, close])

  return (
    <div className="text-sm" data-testid={dataTestid}>
      <div className="flex items-start justify-between gap-x-4">
        <div className="flex min-w-0 flex-col gap-y-1">
          <span className="text-sm font-medium text-ink-muted">{label}</span>
          <div className="min-w-0 break-words text-base text-ink">
            {typeof currentInfo === "string" ? (
              <span className="font-semibold" data-testid="current-info">
                {currentInfo}
              </span>
            ) : (
              currentInfo
            )}
          </div>
        </div>
        <button
          className={`shrink-0 px-2 ${accountTextButton}`}
          onClick={handleToggle}
          type={state ? "reset" : "button"}
          aria-expanded={state}
          aria-controls={editorId}
          data-testid="edit-button"
          data-active={state}
        >
          {state ? "Cancel" : "Edit"}
          <span className="sr-only"> {label.toLowerCase()}</span>
        </button>
      </div>

      <Disclosure>
        <Disclosure.Panel
          static
          className={clx(panel, {
            "max-h-[1000px] opacity-100": isSuccess,
            "max-h-0 opacity-0": !isSuccess,
          })}
          data-testid="success-message"
        >
          <p className="my-4 rounded-[10px] bg-mint-100 px-4 py-3 text-sm font-medium text-[#076d0a]">
            {label} updated successfully
          </p>
        </Disclosure.Panel>
      </Disclosure>

      <Disclosure>
        <Disclosure.Panel
          static
          className={clx(panel, {
            "max-h-[1000px] opacity-100": isError,
            "max-h-0 opacity-0": !isError,
          })}
          data-testid="error-message"
        >
          <p className="my-4 rounded-[10px] bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {errorMessage}
          </p>
        </Disclosure.Panel>
      </Disclosure>

      <Disclosure>
        <Disclosure.Panel
          static
          id={editorId}
          // The closed editor is only faded out, so this keeps its fields out of the tab order.
          inert={!state}
          className={clx(
            "transition-[max-height,opacity] duration-300 ease-in-out motion-reduce:transition-none",
            {
              "max-h-[1000px] overflow-visible opacity-100": state,
              "max-h-0 overflow-hidden opacity-0": !state,
            }
          )}
        >
          <div className="flex flex-col gap-y-2 py-4">
            <div>{children}</div>
            <div className="mt-2 flex items-center justify-end">
              <AccountSubmitButton
                className="w-full small:w-auto"
                data-testid="save-button"
              >
                Save changes
              </AccountSubmitButton>
            </div>
          </div>
        </Disclosure.Panel>
      </Disclosure>
    </div>
  )
}

export default AccountInfo
