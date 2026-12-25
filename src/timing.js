// Film time is in seconds. The sound cue, camera kick and trails share
// one contact frame even when the rendering frame rate changes.
export const CONTACT = 0.62
export const DURATION = 2.46

export function ease(a, b, t) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

export function sampleBeat(out, index, time) {
  const age = time - CONTACT
  const elapsed = Math.max(0, age)
  const forward = ease(-0.145, 0.085, age)
  const rest = 1 - ease(0.34, 1.55, age)
  out.age = age
  out.coil = ease(-CONTACT, -0.145, age) * (1 - forward)
  out.swing = forward * rest
  out.kick = forward * Math.exp(-4 * elapsed) * rest
  out.beat = 0
  if (index === 2) {
    // Each expanding pressure wave starts on a drum hit.
    for (const delay of [0, 0.31, 0.65]) {
      const d = age - delay
      if (d > 0) out.beat += Math.sin(d * 17) * Math.exp(-6 * d) * rest
    }
  }
}
