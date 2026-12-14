import { afterEach, expect, it, vi } from 'vitest'
import { trackHover } from '../src/engine/hover'

afterEach(() => vi.unstubAllGlobals())

function setup() {
  class Control extends EventTarget {
    constructor(readonly parent?: Control) {
      super()
    }
    closest() {
      return this.parent ?? this
    }
    contains(node: Control) {
      return node === this || node.parent === this
    }
  }
  vi.stubGlobal('Node', Control)
  vi.stubGlobal('Element', Control)
  const root = Object.assign(new EventTarget(), { toggleAttribute: vi.fn() })
  const doc = Object.assign(new EventTarget(), { documentElement: root })
  const dispose = trackHover(doc as unknown as Document)
  const hover = () => root.toggleAttribute.mock.lastCall?.[1] ?? false
  const button = new Control()
  const icon = new Control(button)
  const other = new Control()
  function send(
    type: string,
    pointerType: string,
    target = button,
    buttons = 0,
  ) {
    const e = Object.assign(new Event(type), { pointerType, buttons })
    Object.defineProperty(e, 'target', { value: target })
    doc.dispatchEvent(e)
  }
  return { doc, root, hover, send, button, icon, other, dispose }
}
it('clears a mouse press and only restores hover after leaving its control', () => {
  const { send, hover, button, icon, other, dispose } = setup()
  send('pointermove', 'mouse')
  expect(hover()).toBe(true)
  send('pointerdown', 'mouse', icon, 1)
  expect(hover()).toBe(false)
  send('pointermove', 'mouse', other, 1)
  send('pointermove', 'mouse', button)
  send('pointermove', 'mouse', icon)
  expect(hover()).toBe(false)
  send('pointermove', 'mouse', other)
  expect(hover()).toBe(true)
  dispose()
  expect(hover()).toBe(false)
  send('pointermove', 'mouse')
  expect(hover()).toBe(false)
})
it.each(['touch', 'pen'])(
  'clears mouse hover on a %s tap, including mixed input devices',
  (pointer) => {
    const { send, hover, dispose } = setup()
    send('pointermove', 'mouse')
    send('pointerdown', pointer)
    send('pointermove', pointer)
    send('pointerup', pointer)
    expect(hover()).toBe(false)
    send('pointermove', 'mouse')
    expect(hover()).toBe(true)
    dispose()
  },
)
it('resets for keyboard navigation, cancellation and leaving the page', () => {
  const { send, hover, doc, root, dispose } = setup()
  for (const [target, type] of [
    [doc, 'keydown'],
    [doc, 'pointercancel'],
    [root, 'pointerleave'],
  ] as const) {
    send('pointermove', 'mouse')
    expect(hover()).toBe(true)
    target.dispatchEvent(new Event(type))
    expect(hover()).toBe(false)
  }
  dispose()
})
