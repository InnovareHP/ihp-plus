// Railway wipes the server's disk on every deploy, so production stores uploads in an S3 bucket.
export type S3Uploads = {
  bucket: string
  region: string
  // Unset, the AWS SDK's own chain (AWS_* variables or a role) supplies them.
  keys?: { accessKeyId: string; secretAccessKey: string }
  endpoint?: string
  fileUrl: string
}

const trimSlash = (url: string) => url.replace(/\/+$/, '')

export function s3Uploads(env: NodeJS.ProcessEnv = process.env): S3Uploads | null {
  const bucket = env.SHOP_S3_BUCKET
  if (!bucket) return null
  const region = env.SHOP_S3_REGION || 'us-east-1'
  // The same IAM user already sends email and looks up addresses, so its keys are the fallback.
  const accessKeyId = env.SHOP_S3_ACCESS_KEY_ID || env.SES_ACCESS_KEY_ID
  const secretAccessKey = env.SHOP_S3_SECRET_ACCESS_KEY || env.SES_SECRET_ACCESS_KEY
  const keys = accessKeyId && secretAccessKey ? { accessKeyId, secretAccessKey } : undefined
  const endpoint = env.SHOP_S3_ENDPOINT || undefined
  const fileUrl = trimSlash(
    env.SHOP_S3_FILE_URL ||
      (endpoint
        ? `${trimSlash(endpoint)}/${bucket}`
        : `https://${bucket}.s3.${region}.amazonaws.com`),
  )
  return { bucket, region, keys, endpoint, fileUrl }
}

/** Where every uploaded file's link starts, with a trailing slash. */
export function uploadsBase(env: NodeJS.ProcessEnv = process.env): string {
  const s3 = s3Uploads(env)
  if (s3) return `${s3.fileUrl}/`
  return `${env.SHOP_PUBLIC_URL ?? 'http://localhost:9100'}/static/`
}
