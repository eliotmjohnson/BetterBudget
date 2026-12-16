import { isSideBar } from './side-bar';
import { whenFramesSettle } from './when-frames-settle';

const ENTRANCE_LIMIT_MS = 1000;
const STARTING_FRAMES = 3;

function entranceOf(sheet: HTMLElement) {
    return sheet
        .getAnimations()
        .find(
            (animation) =>
                animation instanceof CSSAnimation &&
                animation.animationName === 'sheet-in' &&
                animation.playState === 'running'
        );
}

/**
 * Lets an opening sheet and its dim move once the page draws on time.
 * Their entrances wait, paused, for `data-entered`: focusing a field as a
 * sheet opens, as Add transaction does for its amount, otherwise starts the
 * slide's clock before the rest of the opening's work, so its first drawn
 * frame was already part of the way up. Never rewind the running slide
 * instead: iOS drew the sheet fully open for a frame each time.
 *
 * On the folded iPhone Duo it also asks for an animation frame on every frame
 * until the slide ends. The slide runs without the page, and iOS drew a
 * sheet's contents that started below the screen, such as a long picker list,
 * only at the page's next update, often when the sheet landed; a frame request
 * makes the page update on every frame, which draws them as they arrive.
 * Returns a cancel.
 */
export function releaseEntrance(read: () => readonly (HTMLElement | null)[]) {
    let frame = 0;
    const cancelHold = whenFramesSettle(() => {
        for (const layer of read()) if (layer) layer.dataset.entered = '';
        if (!isSideBar()) return;

        const start = performance.now();
        let frames = 0;
        const keepDrawing = (now: number) => {
            const sheet = read()[0];

            frames += 1;
            if (
                now - start < ENTRANCE_LIMIT_MS &&
                (frames < STARTING_FRAMES || (sheet && entranceOf(sheet)))
            )
                frame = requestAnimationFrame(keepDrawing);
        };

        frame = requestAnimationFrame(keepDrawing);
    });

    return () => {
        cancelHold();
        cancelAnimationFrame(frame);
    };
}

/**
 * Lets a closing sheet and its dim move once the page draws on time. Their
 * exits wait, paused in place, for `data-leaving`, so the work of closing
 * cannot use up the start of the slide. Returns a cancel that also clears the
 * mark, so a sheet opened again before it left holds its next exit too.
 */
export function releaseExit(layers: readonly (HTMLElement | null)[]) {
    const cancelHold = whenFramesSettle(() => {
        for (const layer of layers) markLeaving(layer);
    });

    return () => {
        cancelHold();
        for (const layer of layers) delete layer?.dataset.leaving;
    };
}

export function markLeaving(layer: HTMLElement | null) {
    if (layer) layer.dataset.leaving = '';
}
