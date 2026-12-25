// The camera kick and trails use a shared contact point on the scroll track.
export const CONTACT = 0.62
export const DURATION = 2.46
export const DRUMS = [0, 0.31, 0.65]

export function ease(a, b, t) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

// Both the lettering and lip poses are functions of the same scroll coordinate.
export function bankaiBeat(p) {
  const ban = ease(8.625, 8.68, p)
  const kai = ease(8.836, 8.893, p)
  return {
    ban, kai,
    pause: ease(8.686, 8.784, p),
    jaw: .67 * ban * (1 - ease(8.684, 8.754, p)) + kai * (1 - ease(8.894, 8.966, p)),
    replay: ease(8.92, 8.978, p),
  }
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
    for (const delay of DRUMS) {
      const d = age - delay
      if (d > 0) out.beat += Math.sin(d * 17) * Math.exp(-6 * d) * rest
    }
  }
}
