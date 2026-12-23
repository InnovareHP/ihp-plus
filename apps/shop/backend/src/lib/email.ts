import { SendEmailCommand, SESv2Client } from '@aws-sdk/client-sesv2'

export interface ShopEmail {
  to: string
  // Copied on the email, such as a supplier's other contacts.
  cc?: string[]
  subject: string
  html: string
  text: string
  // Where the recipient's Reply goes; without it, EMAIL_REPLY_TO.
  replyTo?: string
  // An inline file carries the content id the HTML shows it by, such as a letterhead image.
  attachments?: { name: string; mime: string; content: Uint8Array; inline?: string }[]
}

let client: SESv2Client | undefined

// Same variables as the portal's mailer, so one SES identity and key pair serve both.
function sesClient() {
  const accessKeyId = process.env.SES_ACCESS_KEY_ID
  const secretAccessKey = process.env.SES_SECRET_ACCESS_KEY
  client ??= new SESv2Client({
    region: process.env.SES_REGION ?? process.env.AWS_REGION ?? 'us-east-1',
    credentials: accessKeyId && secretAccessKey ? { accessKeyId, secretAccessKey } : undefined,
  })
  return client
}

/** Sends one customer email, or logs it when EMAIL_FROM is unset; never throws. */
export async function sendShopEmail({
  to,
  cc,
  subject,
  html,
  text,
  replyTo,
  attachments,
}: ShopEmail) {
  const from = process.env.EMAIL_FROM
  const reply = replyTo ?? process.env.EMAIL_REPLY_TO
  if (!from) {
    console.warn(`[shop-email:unsent] to=${to} subject="${subject}"\n${text}`)
    return false
  }
  try {
    await sesClient().send(
      new SendEmailCommand({
        FromEmailAddress: from,
        Destination: {
          ToAddresses: to.split(',').map((address) => address.trim()),
          CcAddresses: cc?.length ? cc : undefined,
        },
        ReplyToAddresses: reply ? [reply] : undefined,
        ConfigurationSetName: process.env.SES_CONFIGURATION_SET || undefined,
        Content: {
          Simple: {
            Subject: { Data: subject, Charset: 'UTF-8' },
            Body: {
              Html: { Data: html, Charset: 'UTF-8' },
              Text: { Data: text, Charset: 'UTF-8' },
            },
            Attachments: attachments?.length
              ? attachments.map((file) => ({
                  FileName: file.name,
                  ContentType: file.mime,
                  RawContent: file.content,
                  ContentDisposition: file.inline ? ('INLINE' as const) : ('ATTACHMENT' as const),
                  ContentId: file.inline,
                  ContentTransferEncoding: 'BASE64' as const,
                }))
              : undefined,
          },
        },
      }),
    )
    return true
  } catch (error) {
    // An order is already placed or shipped when this runs, so a mail outage must not undo it.
    console.error(
      `[shop-email:failed] to=${to} subject="${subject}"`,
      error instanceof Error ? error.message : error,
    )
    return false
  }
}
