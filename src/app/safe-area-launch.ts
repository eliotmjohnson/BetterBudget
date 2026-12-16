/**
 * Inline head script for the installed iOS app. iOS can report its safe-area
 * insets a few frames after the page starts. Until it does, a portrait launch
 * gets `--safe-area-top-launch`, the status-bar height saved on an earlier
 * launch, or, with nothing saved, is marked `data-safe-area-pending` so
 * `tokens.css` keeps it hidden.
 *
 * The iPhone Duo (`screen.width` 466, folded or not) is always hidden instead,
 * because iOS also starts its page at a size that says nothing about the real
 * one. It is shown once iOS reports an inset, the visible area has reached the
 * layout's size, and `data-side-bar` agrees with that inset.
 *
 * A hidden page is shown after 600 ms regardless, and the script stops after
 * 3 s. Both count from the first frame, which on a slow load can come seconds
 * after the script runs, because iOS reports its insets only after it.
 */
export const safeAreaLaunchScript = `(() => {
    const duo = screen.width === 466;

    if (navigator.standalone !== true) return;
    if (!duo && !matchMedia('(orientation: portrait)').matches) return;
    const key = 'betterBudgetSafeAreaTop';
    const root = document.documentElement;
    const probe = document.createElement('div');
    const settled = ({ width: side, height: top }) => {
        if (top <= 0 && side <= 0) return false;
        if (!duo) return true;
        const grown = innerWidth >= root.clientWidth && innerHeight >= root.clientHeight;
        const strip = innerWidth < 760 && side > top;

        return grown && strip === root.hasAttribute('data-side-bar');
    };
    const finish = ({ height: top }) => {
        probe.remove();
        root.removeAttribute('data-safe-area-pending');
        root.style.removeProperty('--safe-area-top-launch');
        if (duo || top <= 0) return;
        try { localStorage.setItem(key, String(top)); } catch {}
    };

    probe.style.cssText = 'position:fixed;top:0;width:max(env(safe-area-inset-left),env(safe-area-inset-right));height:env(safe-area-inset-top);visibility:hidden;pointer-events:none';
    root.append(probe);
    const initial = probe.getBoundingClientRect();

    if (settled(initial)) return finish(initial);
    let saved = 0;

    try { saved = duo ? 0 : Number(localStorage.getItem(key)) || 0; } catch {}
    if (saved > 0) root.style.setProperty('--safe-area-top-launch', saved + 'px');
    else root.setAttribute('data-safe-area-pending', '');
    let startedAt = null;
    const check = () => {
        if (startedAt === null) startedAt = performance.now();
        const insets = probe.getBoundingClientRect();
        const elapsed = performance.now() - startedAt;

        if (settled(insets) || elapsed >= 3000) return finish(insets);
        if (elapsed >= 600) root.removeAttribute('data-safe-area-pending');
        requestAnimationFrame(check);
    };

    requestAnimationFrame(check);
})();`;

/**
 * Inline head script for the installed iOS app that keeps `--viewport-height`
 * from falling short of the screen. On some launches iOS resolves `100lvh`
 * below the height a fixed element spans, so the root and every surface sized
 * from the token end above the bottom edge. It measures both and, when the
 * fixed span is taller, sets `--viewport-height-floor` on `html` to it. The
 * floor only rises while the page width holds, so the keyboard never lowers
 * it, and resets when the width changes on rotation or folding. It measures
 * every frame for 3 s after the page starts or returns to view, and on resize.
 */
export const viewportFloorScript = `(() => {
    if (navigator.standalone !== true) return;
    const root = document.documentElement;
    const probe = (height) => {
        const box = document.createElement('div');

        box.style.cssText = 'position:fixed;top:0;width:0;visibility:hidden;pointer-events:none;' + height;
        root.append(box);
        const measured = box.getBoundingClientRect().height;

        box.remove();
        return measured;
    };
    let width = 0;
    let floor = 0;
    let until = 0;
    const measure = () => {
        const reach = probe('bottom:0');
        const large = probe('height:100lvh');

        if (innerWidth !== width) {
            width = innerWidth;
            floor = 0;
        }
        floor = Math.max(floor, reach);
        if (floor - large >= 1) root.style.setProperty('--viewport-height-floor', floor + 'px');
        else root.style.removeProperty('--viewport-height-floor');
    };
    const poll = () => {
        measure();
        if (performance.now() < until) requestAnimationFrame(poll);
    };
    const watch = () => {
        const idle = performance.now() >= until;

        until = performance.now() + 3000;
        if (idle) poll();
    };

    watch();
    addEventListener('resize', measure);
    addEventListener('pageshow', watch);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') watch();
    });
})();`;

/**
 * Inline head script that marks `html` with `data-island` (`left`, `right`, or
 * `top`) from the screen's rotation, and with `data-side-bar='right'` while a
 * page narrower than 760 px has its status bar down the right edge instead of
 * across the top, as the folded iPhone Duo does, and keeps both current on
 * every resize and orientation change. iOS reports equal left and right insets
 * in landscape, so the landscape layout reads `data-island` to pad only the
 * side the Dynamic Island is on. The side bar is read from the insets, not the
 * rotation, because the folded Duo reports a rotation of 0 with its status bar
 * on the right; it is re-read on visual-viewport resizes too, because the
 * Duo's last launch resize reaches only the visual viewport. Each change is
 * re-read every frame for 800 ms, because iOS can fire the resize before it
 * updates the insets: Safari on the folded Duo, rotated back to portrait,
 * otherwise kept landscape's right inset and the side bar. A launch is re-read
 * the same way from its first frame, because the inset can arrive after the
 * page starts. While the side bar comes or goes, `html` also carries
 * `data-layout-switching` until two frames have been drawn, so controls that
 * move with it take their new place at once instead of animating there.
 */
export const islandSideScript = `(() => {
    const root = document.documentElement;
    const probe = document.createElement('div');

    probe.style.cssText = 'position:fixed;top:0;width:env(safe-area-inset-right);height:env(safe-area-inset-top);visibility:hidden;pointer-events:none';
    let switchFrame = 0;
    const holdSwitch = () => {
        cancelAnimationFrame(switchFrame);
        root.setAttribute('data-layout-switching', '');
        switchFrame = requestAnimationFrame(() => {
            switchFrame = requestAnimationFrame(() => root.removeAttribute('data-layout-switching'));
        });
    };
    const mark = () => {
        const angle = screen.orientation ? screen.orientation.angle : Number(window.orientation) || 0;

        root.append(probe);
        const box = probe.getBoundingClientRect();

        probe.remove();

        const inset = innerWidth < 760 && box.width >= 44 && box.width > box.height;

        root.setAttribute('data-island', angle === 90 ? 'left' : angle === 270 || angle === -90 ? 'right' : 'top');
        if (inset !== root.hasAttribute('data-side-bar')) holdSwitch();
        if (inset) root.setAttribute('data-side-bar', 'right');
        else root.removeAttribute('data-side-bar');
    };

    let settleUntil = 0;
    const settle = () => {
        mark();
        if (performance.now() < settleUntil) requestAnimationFrame(settle);
    };
    const remark = () => {
        const settling = performance.now() < settleUntil;

        settleUntil = performance.now() + 800;
        if (!settling) settle();
    };

    mark();
    requestAnimationFrame(remark);
    window.addEventListener('resize', remark);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', remark);
    if (screen.orientation) screen.orientation.addEventListener('change', remark);
    else window.addEventListener('orientationchange', remark);
})();`;

/**
 * Inline head script that marks `html` with `data-launching` until the app's
 * first frame has faded in from the launch screen's white (`launch-reveal`),
 * so the whole page does not appear at once behind the fading logo. Screens
 * the app opens later, such as another month, do not fade from white.
 */
export const launchRevealScript = `(() => {
    const root = document.documentElement;
    const finish = (event) => {
        if (event.animationName !== 'launch-reveal') return;
        root.removeAttribute('data-launching');
        document.removeEventListener('animationend', finish);
    };

    root.setAttribute('data-launching', '');
    document.addEventListener('animationend', finish);
})();`;
