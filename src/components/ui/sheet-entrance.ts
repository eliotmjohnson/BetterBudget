import { isSideBar } from './side-bar';

const ENTRANCE_LIMIT_MS = 1000;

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
 * On the folded iPhone Duo, rewinds a sheet's `sheet-in` slide to its start
 * on its first frame, then asks for an animation frame on every frame of the
 * slide until it ends. Focusing a field as a sheet opens, as Add transaction
 * does for its amount, resolves the sheet's style and starts the slide's clock
 * before the rest of the opening's work, so its first drawn frame was already
 * more than halfway up; the first frame comes before anything of the sheet is
 * drawn, so the rewind is never seen. The slide runs without the page, and iOS
 * drew a sheet's contents that started below the screen, such as a long
 * picker list, only at the page's next update, often when the sheet landed;
 * a frame request makes the page update on every frame, which draws them as
 * they arrive. Returns a cancel.
 */
export function keepDrawingDuringEntrance(read: () => HTMLElement | null) {
    if (!isSideBar()) return () => undefined;
    const start = performance.now();
    let frame = 0;
    let rewound = false;
    const tick = (now: number) => {
        const sheet = read();
        const entrance = sheet ? entranceOf(sheet) : undefined;

        if (entrance && !rewound) {
            rewound = true;
            entrance.currentTime = 0;
        }
        if (
            now - start < ENTRANCE_LIMIT_MS &&
            (!sheet || entrance || now - start < 100)
        )
            frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
}
