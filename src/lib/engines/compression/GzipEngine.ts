import {gunzipSync} from 'fflate'

import DecompressionStreamEngine from './base/DecompressionStreamEngine.ts'

export default class GzipEngine extends DecompressionStreamEngine {
  readonly aliases = new Set(['g', 'gz', 'gzip'])
  readonly format = 'gzip'

  decode(input: Uint8Array, maxOutputLength?: number) {
    if (maxOutputLength === undefined) {
      return gunzipSync(input)
    }
    // fflate allocates from the gzip trailer and silently truncates to a supplied buffer.
    // Bound the allocation and reserve one extra byte to detect understated sizes.
    const view = new DataView(input.buffer, input.byteOffset, input.byteLength)
    const size = view.getUint32(input.byteLength - 4, true)
    this.checkLength(size, maxOutputLength)
    const output = gunzipSync(input, {out: new Uint8Array(size + 1)})
    if (output.byteLength !== size) {
      throw new RangeError('Invalid gzip output length.')
    }
    return output
  }
}
