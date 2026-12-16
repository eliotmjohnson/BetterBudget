const RESUME_MS = 300;
const SAMPLE_WINDOW_MS = 100;
const SCREEN_LEAD_MS = 32;
let tracked: EventTarget | null = null;
let samples: { at: number; top: number }[] = [];

function recordScroll(event: Event) {
    const scroller = event.target;

    if (!(scroller instanceof HTMLElement)) return;

    const at = performance.now();

    if (scroller !== tracked) samples = [];
    tracked = scroller;
    samples = samples.filter((sample) => at - sample.at < SAMPLE_WINDOW_MS);
    samples.push({ at, top: scroller.scrollTop });
}

/**
 * Keeps the last moments of scrolling anywhere in the app, so `haltScroll` can
 * tell how fast a page is coasting. Returns a stop.
 */
export function trackScrollSpeed() {
    const options = { capture: true, passive: true };

    document.addEventListener('scroll', recordScroll, options);

    return () => document.removeEventListener('scroll', recordScroll, options);
}

/** Pixels per millisecond `scroller` is moving at, or 0 at rest. */
function scrollSpeed(scroller: HTMLElement) {
    const now = performance.now();
    const recent = samples.filter(({ at }) => now - at < SAMPLE_WINDOW_MS);
    const first = recent[0];
    const last = recent.at(-1);

    if (scroller !== tracked || !first || !last || last.at <= first.at)
        return 0;

    return (last.top - first.top) / (last.at - first.at);
}

/**
 * Stops a page that is still coasting from a flick, so the copy taken of it as
 * it leaves matches what is on screen. Losing its scrolling for a moment is
 * what ends the coast. iOS draws a coasting page about two frames ahead of the
 * `scrollTop` a script reads, so it is stopped that much further on; stopped at
 * `scrollTop`, it visibly snapped back. A page at rest, or already at or past
 * an end, is left alone, because hiding the overflow would snap its bounce, and
 * so is one with a scroll bar that takes up width, because it would shift.
 */
export function haltScroll(scroller: HTMLElement | null) {
    if (!scroller || scroller.offsetWidth !== scroller.clientWidth) return;

    const speed = scrollSpeed(scroller);
    const top = scroller.scrollTop;
    const end = scroller.scrollHeight - scroller.clientHeight;

    if (speed === 0 || top <= 0 || top >= end) return;
    scroller.style.overflowY = 'hidden';
    scroller.scrollTop = Math.min(
        end,
        Math.max(0, top + speed * SCREEN_LEAD_MS)
    );
    window.setTimeout(() => {
        scroller.style.overflowY = '';
    }, RESUME_MS);
}
