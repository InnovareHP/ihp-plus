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
    <Text className="inline-block txt-medium text-ui-fg-subtle w-full overflow-hidden text-ellipsis">
      {design.kind === "request"
        ? `Design: made by our team${names ? ` (using ${names})` : ""}`
        : `Design: ${names}`}
    </Text>
  )
}

export default LineItemDesign
