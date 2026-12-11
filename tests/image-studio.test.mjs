import test from 'node:test'
import assert from 'node:assert/strict'
import { generateStudioImage } from '../src/lib/image-studio.mjs'

test('creates one image using the server-selected model without automatic retries', async () => {
  let request
  const image = await generateStudioImage({ prompt: '  a bottle  ', size: '1024x1024' }, async options => {
    request = options
    return { images: [{ base64: 'YQ==', mediaType: 'image/png' }] }
  })
  assert.equal(request.model, 'bfl/flux-3-image-klein')
  assert.equal(request.prompt, 'a bottle')
  assert.equal(request.n, 1)
  assert.equal(request.maxRetries, 0)
  assert.deepEqual(image, { base64: 'YQ==', mediaType: 'image/png' })
})

test('rejects invalid input before invoking the provider', async () => {
  let called = false
  const provider = async () => { called = true }
  await assert.rejects(generateStudioImage({ prompt: ' ', size: '1024x1024' }, provider), TypeError)
  await assert.rejects(generateStudioImage({ prompt: 'test', size: '50000x50000' }, provider), TypeError)
  assert.equal(called, false)
})

test('does not accept a provider response without an image', async () => {
  await assert.rejects(generateStudioImage({ prompt: 'test', size: '1024x1024' }, async () => ({ images: [] })), /no usable image/)
})
