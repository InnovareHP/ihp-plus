import { readDesign } from "@lib/util/design"
import { Text } from "@medusajs/ui"

type LineItemDesignProps = {
  metadata?: Record<string, unknown> | null
}

const LineItemDesign = ({ metadata }: LineItemDesignProps) => {
  const design = readDesign(metadata)
  if (!design) {
    return null
  }
  const names = [
    ...design.files.map((file) => file.name),
    ...(design.link ? ["your link"] : []),
  ].join(", ")

  return (
    // File names have no spaces to wrap at, and one long name would push the row out of its card.
    <Text className="inline-block w-full overflow-hidden text-ellipsis text-sm text-ink-muted [overflow-wrap:anywhere]">
      {design.kind === "request"
        ? `Design: made by our team${names ? ` (using ${names})` : ""}`
        : `Design: ${names}`}
    </Text>
  )
}

export default LineItemDesign
