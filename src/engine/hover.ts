// Touch browsers can keep :hover until the next tap. Enable it only for real
// mouse movement, even on a computer that also has a touchscreen.
export function trackHover(doc: Document) {
  const root = doc.documentElement
  let pressed: Element | null = null
  let enabled = false
  function enable(value: boolean) {
    if (enabled === value) return
    enabled = value
    root.toggleAttribute('data-hover', enabled)
  }
  function reset() {
    pressed = null
    enable(false)
  }
  function down(event: PointerEvent) {
    reset()
    if (event.pointerType === 'mouse' && event.target instanceof Element)
      pressed = event.target.closest(
        'button, a, label, select, summary, [role="button"]',
      )
  }
  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return reset()
    if (enabled || event.buttons) return
    // A small movement over the same button or one of its icons should not
    // bring back the hover effect immediately after pressing it.
    if (
      pressed &&
      event.target instanceof Node &&
      pressed.contains(event.target)
    )
      return
    pressed = null
    enable(true)
  }
  const listeners = new AbortController()
  const options = { capture: true, passive: true, signal: listeners.signal }
  doc.addEventListener('pointerdown', down, options)
  doc.addEventListener('pointermove', move, options)
  doc.addEventListener('pointercancel', reset, options)
  doc.addEventListener('keydown', reset, options)
  root.addEventListener('pointerleave', reset, { signal: listeners.signal })
  return () => {
    listeners.abort()
    reset()
  }
}
