import type { MouseEvent } from 'react'

/** What has a tap of its own inside a card, with the small gaps between the buttons of one row. */
const OWN = 'a, button, input, select, textarea, label, [role="tablist"], [role="group"], [role="radiogroup"], [data-own-tap]'

/**
 * A tap anywhere on a card opens it, except on something that does its own thing. The card keeps a real button for the
 * keyboard and for screen readers, so the card itself needs no role.
 */
export function cardTap(open: () => void) {
  return (event: MouseEvent<HTMLElement>) => {
    if ((event.target as Element).closest(OWN)) return
    // Someone who marks text with the mouse wants the text.
    if (window.getSelection()?.toString()) return
    open()
  }
}
