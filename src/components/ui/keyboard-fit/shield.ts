const SHIELD = 'data-keyboard-shield';
const SHIELD_CURVE = 'cubic-bezier(0.2, 1, 0.45, 1)';
const CORNER_ROOM = 44;
const SHIELD_MOTIONS = {
    raise: `height 360ms ${SHIELD_CURVE} -24ms`,
    lower: 'height 230ms cubic-bezier(0.2, 0.05, 0.3, 1) -8ms',
    adjust: `height 100ms ${SHIELD_CURVE}`
};

/**
 * The white strip that belongs to `sheet`. It is a fixed layer beside the
 * sheet rather than inside it, because the sheet clips its children to its
 * own height: a short sheet grows more slowly than the keyboard rises, and a
 * strip inside it could not reach above the sheet's top, so the dimmed page
 * showed through the keyboard until the sheet caught up.
 */
function shieldOf(sheet: HTMLElement) {
    const id = sheet.dataset.keyboardShieldId;

    return id
        ? document.querySelector<HTMLElement>(`[${SHIELD}="${CSS.escape(id)}"]`)
        : null;
}

/** Whether `sheet`'s white strip is currently covering anything. */
export function shieldRaised(sheet: HTMLElement) {
    return Number.parseFloat(shieldOf(sheet)?.style.height ?? '') > 0;
}

/**
 * Keeps the strip below the top of a sheet while `entering` says it is still
 * sliding in, where a keyboard raised as the sheet opens would otherwise carry
 * the strip up ahead of it as a bare white block. `CORNER_ROOM` keeps the
 * strip's square corners inside the sheet's rounded ones.
 */
function capShield(
    sheet: HTMLElement,
    shield: HTMLElement,
    entering: (sheet: HTMLElement) => boolean
) {
    if (shield.style.maxHeight || !entering(sheet)) return;
    const cap = () => {
        if (!sheet.isConnected || !entering(sheet)) {
            shield.style.removeProperty('max-height');

            return;
        }
        const below =
            shield.getBoundingClientRect().bottom -
            sheet.getBoundingClientRect().top -
            CORNER_ROOM;

        shield.style.maxHeight = `${Math.max(0, below)}px`;
        requestAnimationFrame(cap);
    };

    cap();
}

/**
 * Moves the white strip at the bottom of the screen in front of `sheet` to
 * `cover`, the height the keyboard covers, on the keyboard's own motion. The
 * iOS keyboard is translucent, and the sheet's inset cannot always keep
 * content out from under it: a sheet that grows eases its inset slower than the keyboard, and
 * one that reaches its `max-height` partway takes the rest from its body only
 * afterwards, so Edit category's Save button and colors showed through the
 * keyboard. The strip covers whatever is there. Rising, it starts 24 ms into
 * its curve, which keeps its top at most about 22 pt ahead of the keyboard's
 * edge and never behind it. Lowering, the body behind it is already back at
 * full length, so it starts 8 ms into its curve: never ahead of the keyboard,
 * which would bare that content, and at most about 15 pt behind it, where a
 * frame late left a white band of up to about 100 pt.
 */
export function moveShield(
    sheet: HTMLElement,
    cover: number,
    kind: keyof typeof SHIELD_MOTIONS,
    entering?: (sheet: HTMLElement) => boolean
) {
    const shield = shieldOf(sheet);

    if (!shield) return;
    if (entering) capShield(sheet, shield, entering);
    shield.style.transition = SHIELD_MOTIONS[kind];
    shield.style.height = `${cover}px`;
}

export function clearShield(sheet: HTMLElement) {
    const shield = shieldOf(sheet);

    shield?.style.removeProperty('transition');
    shield?.style.removeProperty('height');
}
