// The header, rows and skeleton share these so their columns line up; a "use client" file can't export them to the server.
export const cartColumns =
  "medium:grid-cols-[64px_minmax(0,1fr)_156px_64px_104px]"

export const cartRow = `grid grid-cols-[64px_minmax(0,1fr)_auto] gap-x-4 gap-y-4 border-b border-[#d9d9d9] py-5 medium:items-center ${cartColumns}`
