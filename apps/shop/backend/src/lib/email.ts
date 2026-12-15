import { SendEmailCommand, SESv2Client } from '@aws-sdk/client-sesv2'

export interface ShopEmail {
  to: string
  subject: string
  html: string
  text: string
  // Where the recipient's Reply goes; without it, EMAIL_REPLY_TO.
  replyTo?: string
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
export async function sendShopEmail({ to, subject, html, text, replyTo }: ShopEmail) {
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
        Destination: { ToAddresses: to.split(',').map((address) => address.trim()) },
        ReplyToAddresses: reply ? [reply] : undefined,
        ConfigurationSetName: process.env.SES_CONFIGURATION_SET || undefined,
        Content: {
          Simple: {
            Subject: { Data: subject, Charset: 'UTF-8' },
            Body: {
              Html: { Data: html, Charset: 'UTF-8' },
              Text: { Data: text, Charset: 'UTF-8' },
            },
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
