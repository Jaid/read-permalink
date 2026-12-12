import CompressionEngine from './CompressionEngine.ts'

export default abstract class DecompressionStreamEngine extends CompressionEngine {
  abstract readonly format: 'brotli' | 'gzip' | 'zstd'

  override async decodeAsync(input: Uint8Array, maxOutputLength?: number) {
    let decoder: DecompressionStream
    try {
      // eslint-disable-next-line typescript/no-unnecessary-type-assertion -- DOM-only consumers have narrower format types than Bun. Probe the actual constructor.
      decoder = new DecompressionStream(this.format as ConstructorParameters<typeof DecompressionStream>[0])
    } catch {
      return this.decode(input, maxOutputLength)
    }
    const blob = new Blob([Uint8Array.from(input)])
    const stream = blob.stream().pipeThrough(decoder)
    if (maxOutputLength === undefined) {
      const response = new Response(stream)
      try {
        return await response.bytes()
      } catch {
        return this.decode(input)
      }
    }
    let length = 0
    const bounded = stream.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
      transform: (chunk, controller) => {
        length += chunk.byteLength
        this.checkLength(length, maxOutputLength)
        controller.enqueue(chunk)
      },
    }))
    const response = new Response(bounded)
    return response.bytes()
  }
}
