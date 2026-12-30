const FIELDS = [
  "first_name",
  "last_name",
  "address_1",
  "address_2",
  "company",
  "postal_code",
  "city",
  "country_code",
  "province",
  "phone",
]

// Saved addresses hold null where the form holds "", so blanks count as equal.
export default function compareAddresses(address1: any, address2: any) {
  return FIELDS.every(
    (field) => (address1?.[field] || "") === (address2?.[field] || "")
  )
}
