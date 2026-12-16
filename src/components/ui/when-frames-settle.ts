const ON_TIME_MS = 40;
const LIMIT_MS = 280;

/**
 * Runs `start` once the page is drawing on time again: on the first animation
 * frame that follows the one before it without a stall, or after `LIMIT_MS`.
 * A slide held until then shows its first steps. A fixed number of frames is
 * not enough, because the work of opening a page or sheet is spread over
 * several slow frames, and whichever one the slide starts in uses up its
 * beginning. `ON_TIME_MS` leaves room for the 30 Hz of Low Power Mode. Returns
 * a cancel.
 */
export function whenFramesSettle(start: () => void) {
    const requested = performance.now();
    let previous: number | null = null;
    let frame = 0;
    const tick = (now: number) => {
        const onTime = previous !== null && now - previous < ON_TIME_MS;

        previous = now;
        if (onTime || performance.now() - requested > LIMIT_MS) start();
        else frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
}

/**
 * Runs `work` once what is on the page now has been drawn, so a motion just
 * started, such as the tab bar's lens, is under way before work heavy enough
 * to stall the page begins. Returns a cancel.
 */
export function afterNextPaint(work: () => void) {
    let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(work);
    });

    return () => cancelAnimationFrame(frame);
}
