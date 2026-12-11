import { generateImage } from 'ai'

// This is a server-side building block. It is not an HTTP endpoint: callers
// must first authenticate a user and reserve their budget in durable storage.
export async function generateStudioImage(input, generate = generateImage) {
  if (!input || typeof input.prompt !== 'string' || !input.prompt.trim() || input.prompt.length > 4000) {
    throw new TypeError('Prompt must contain 1 to 4000 characters.')
  }
  const sizes = new Set(['1024x1024', '1536x1024', '1024x1536'])
  if (!sizes.has(input.size)) throw new TypeError('Unsupported image size.')

  const response = await generate({
    model: 'bfl/flux-3-image-klein',
    prompt: input.prompt.trim(),
    size: input.size,
    n: 1,
    maxRetries: 0,
    abortSignal: AbortSignal.timeout(120000),
  })
  const image = response.images?.[0]
  if (!image?.base64 || !/^image\/(png|jpeg|webp)$/.test(image.mediaType)) {
    throw new Error('Image provider returned no usable image.')
  }
  return { base64: image.base64, mediaType: image.mediaType }
}
