import { Mp3Encoder } from "@breezystack/lamejs";

const toInt16 = (samples: Float32Array) => {
  const converted = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i += 1) {
    const sample = Math.max(-1, Math.min(1, samples[i]));
    converted[i] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
  }
  return converted;
};

/** Turn a microphone recording into an MP3, regardless of the browser's recording format. */
export const encodeMp3 = async (recording: Blob) => {
  if (recording.type === "audio/mpeg") return recording;
  const AudioContextConstructor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextConstructor) throw new Error("This browser can't make an MP3. Try the latest Chrome or Safari.");
  const context = new AudioContextConstructor();
  try {
    const audio = await context.decodeAudioData(await recording.arrayBuffer());
    const channels = Math.min(audio.numberOfChannels, 2);
    const left = toInt16(audio.getChannelData(0));
    const right = channels === 2 ? toInt16(audio.getChannelData(1)) : undefined;
    const encoder = new Mp3Encoder(channels, audio.sampleRate, 128);
    const chunks: BlobPart[] = [];
    for (let start = 0; start < audio.length; start += 1152) {
      const leftChunk = left.subarray(start, start + 1152);
      const encoded = right ? encoder.encodeBuffer(leftChunk, right.subarray(start, start + 1152)) : encoder.encodeBuffer(leftChunk);
      if (encoded.length) chunks.push(new Uint8Array(encoded).buffer as ArrayBuffer);
    }
    const tail = encoder.flush();
    if (tail.length) chunks.push(new Uint8Array(tail).buffer as ArrayBuffer);
    return new Blob(chunks, { type: "audio/mpeg" });
  } catch {
    throw new Error("Couldn't turn that recording into an MP3. Please try again.");
  } finally {
    await context.close().catch(() => undefined);
  }
};
