import { NextResponse, type NextRequest } from 'next/server'
import { isAdminGroupValue, normalizeAccessValues } from '@/lib/auth/access'
import { authCookies, decodeJwtClaims, getJwtExpiry } from '@/lib/auth/oidc'

export const runtime = 'nodejs'
const MAX_PRODUCT_IMAGE_SIZE = 5 * 1024 * 1024

function getClaimValues(value: unknown) {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string')
  }

  return typeof value === 'string' ? [value] : []
}

export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get(authCookies.accessToken)?.value
  const claims = accessToken ? decodeJwtClaims(accessToken) : null

  if (!claims || (getJwtExpiry(accessToken!) ?? 0) * 1000 <= Date.now()) {
    return NextResponse.json({ message: 'Your session has expired. Please sign in again.' }, { status: 401 })
  }

  const roleValues = [
    ...getClaimValues(claims.group),
    ...getClaimValues(claims.roles),
    ...getClaimValues(claims.realm_access?.roles),
    ...Object.values(claims.resource_access ?? {}).flatMap((resource) => getClaimValues(resource.roles)),
  ]

  if (!normalizeAccessValues(roleValues).some(isAdminGroupValue)) {
    return NextResponse.json({ message: 'You do not have permission to upload product images.' }, { status: 403 })
  }

  const cloudinaryUrl = process.env.CLOUDINARY_URL

  if (!cloudinaryUrl) {
    return NextResponse.json({ message: 'Product image uploads are not configured.' }, { status: 503 })
  }

  let cloudinary: URL
  try {
    cloudinary = new URL(cloudinaryUrl)
  } catch {
    return NextResponse.json({ message: 'The Cloudinary connection URL is invalid.' }, { status: 503 })
  }

  let apiKey: string
  let apiSecret: string
  try {
    apiKey = decodeURIComponent(cloudinary.username)
    apiSecret = decodeURIComponent(cloudinary.password)
  } catch {
    return NextResponse.json({ message: 'The Cloudinary connection URL is invalid.' }, { status: 503 })
  }
  const cloudName = cloudinary.hostname
  if (cloudinary.protocol !== 'cloudinary:' || !cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({ message: 'The Cloudinary connection URL is invalid.' }, { status: 503 })
  }

  let image: FormDataEntryValue | null
  try {
    image = (await request.formData()).get('file')
  } catch {
    return NextResponse.json({ message: 'Choose an image file and try again.' }, { status: 400 })
  }

  if (!(image instanceof File) || !image.type.startsWith('image/')) {
    return NextResponse.json({ message: 'Choose a valid image file.' }, { status: 400 })
  }
  if (image.size > MAX_PRODUCT_IMAGE_SIZE) {
    return NextResponse.json({ message: 'The image must be 5 MB or smaller.' }, { status: 413 })
  }

  const uploadFormData = new FormData()
  uploadFormData.set('file', image)
  uploadFormData.set('folder', 'barProductImages')

  let response: Response
  try {
    response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
      method: 'POST',
      headers: { Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString('base64')}` },
      body: uploadFormData,
      cache: 'no-store',
    })
  } catch {
    return NextResponse.json({ message: 'Cloudinary could not be reached. Please try again.' }, { status: 502 })
  }

  let result: { secure_url?: string }
  try {
    result = await response.json() as { secure_url?: string }
  } catch {
    return NextResponse.json({ message: 'Cloudinary returned an invalid upload response.' }, { status: 502 })
  }
  if (!response.ok || !result.secure_url) {
    return NextResponse.json({ message: 'Cloudinary could not upload the image. Please try again.' }, { status: 502 })
  }

  return NextResponse.json({ productImageUrl: result.secure_url })
}
