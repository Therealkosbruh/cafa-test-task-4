import type { AcousticMetrics } from '@/entities/animal/model/types';

function estimateZeroCrossingFrequency(samples: Float32Array, sampleRate: number): number {
  let zeroCrossings = 0;
  for (let i = 1; i < samples.length; i += 1) {
    const prev = samples[i - 1] ?? 0;
    const curr = samples[i] ?? 0;
    if ((prev >= 0 && curr < 0) || (prev < 0 && curr >= 0)) {
      zeroCrossings += 1;
    }
  }
  const durationSeconds = samples.length / sampleRate;
  if (durationSeconds <= 0) {
    return 0;
  }
  return zeroCrossings / (2 * durationSeconds);
}

function estimateRhythmicity(samples: Float32Array, sampleRate: number): boolean {
  const windowSize = Math.max(1, Math.floor(sampleRate * 0.05));
  const energies: number[] = [];

  for (let offset = 0; offset < samples.length; offset += windowSize) {
    let sumSq = 0;
    const end = Math.min(samples.length, offset + windowSize);
    for (let i = offset; i < end; i += 1) {
      const val = samples[i] ?? 0;
      sumSq += val * val;
    }
    energies.push(Math.sqrt(sumSq / Math.max(1, end - offset)));
  }

  if (energies.length < 4) {
    return false;
  }

  const avg = energies.reduce((acc, v) => acc + v, 0) / energies.length;
  let peaks = 0;
  for (let i = 1; i < energies.length - 1; i += 1) {
    const prev = energies[i - 1] ?? 0;
    const curr = energies[i] ?? 0;
    const next = energies[i + 1] ?? 0;
    if (curr > avg * 1.25 && curr > prev && curr >= next) {
      peaks += 1;
    }
  }
  return peaks >= 2;
}

export async function analyzeAudioFile(file: File): Promise<AcousticMetrics> {
  const arrayBuffer = await file.arrayBuffer();
  const audioContext = new AudioContext();
  try {
    const decoded = await audioContext.decodeAudioData(arrayBuffer);
    const channelData = decoded.getChannelData(0);
    const maxSamples = Math.min(channelData.length, decoded.sampleRate * 10);
    const slice = channelData.subarray(0, maxSamples);

    let sumSq = 0;
    for (let i = 0; i < slice.length; i += 1) {
      const val = slice[i] ?? 0;
      sumSq += val * val;
    }
    const rmsAmplitude = Math.sqrt(sumSq / Math.max(1, slice.length));
    const dominantFrequencyHz = estimateZeroCrossingFrequency(slice, decoded.sampleRate);
    const isRhythmic = estimateRhythmicity(slice, decoded.sampleRate);

    return {
      dominantFrequencyHz: Math.round(dominantFrequencyHz),
      durationMs: Math.round(decoded.duration * 1000),
      rmsAmplitude: Number(rmsAmplitude.toFixed(3)),
      isRhythmic,
      sourceName: file.name,
    };
  } finally {
    await audioContext.close();
  }
}
