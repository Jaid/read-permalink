import Engine from '../../base/Engine.ts'

export default abstract class CompressionEngine extends Engine {
  protected checkLength(length: number, maxOutputLength?: number) {
    if (maxOutputLength !== undefined && length > maxOutputLength) {
      throw new RangeError('Permalink data exceeds maxOutputLength.')
    }
  }

  abstract decode(input: Uint8Array, maxOutputLength?: number): Uint8Array

  decodeAsync(input: Uint8Array, maxOutputLength?: number): Promise<Uint8Array> | Uint8Array {
    return this.decode(input, maxOutputLength)
  }
}
