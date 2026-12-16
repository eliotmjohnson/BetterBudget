/**
 * Inline head script for the installed iOS app. When iOS has not yet reported
 * its safe-area insets as the page starts, it sets `--safe-area-top-launch` to
 * the status-bar height saved on an earlier portrait launch, or, before one
 * exists or on a device that has shown a side status bar (the folded iPhone
 * Duo, whose top inset is 0), marks the document `data-safe-area-pending` so it
 * stays hidden until iOS reports an inset. Once iOS reports a top inset it
 * clears both and saves the value; a side status bar instead clears both at
 * once and records that this device has one. A side status bar is a side inset
 * or, from iOS 27.2, a phone-sized page at least 44 px narrower than its
 * screen, because iOS then keeps the strip outside the page with no inset. It
 * saves the screen width that narrower page was seen on, and a later launch on
 * that screen stays hidden until the page narrows, for up to 1.5 s, because iOS
 * first lays it out at the screen's full width. If the page never narrows
 * there, it forgets the width. A side status bar seen only as an inset reveals
 * the page but keeps the script watching for the narrower page, because iOS
 * reports the inset at full width before it narrows the page. While a record
 * exists, `data-fence-launch` on `html` for the first 3 s lets `tokens.css`
 * hide the page in any frame it is laid out at the Duo cover's full 466 px, so
 * the full-width frame never shows whatever order iOS reports things in. A
 * page still narrower a second after the script finishes or after a resize
 * writes the record, and one at 466 px then drops it; a narrower page seen
 * only briefly never writes it, because iOS
 * 27.3 lays the page out 84 px narrower for its first frames, then at the full
 * 466 px with the strip as an inset, and recording that brief narrow page hid
 * every launch's final, full-width layout for the whole 3 s. Without a record,
 * a launch on the Duo cover (a 466 px screen) therefore trusts neither that
 * narrow page nor a bare inset: it stays hidden until `islandSideScript` has
 * marked `data-side-bar` and `innerWidth` has reached the full 466 px, for up
 * to 600 ms, so the page is never drawn under the strip and then moved beside
 * it. iOS reports the inset and lays the page out at 466 px about 40 ms before
 * the visual viewport, and with it `innerWidth`, grows from 382 px. The
 * unfolded Duo, whose `screen.width` is also 466, is held the same way. On the
 * Duo the size a launch starts at means nothing: iOS 27.3 has started one at
 * 382 x 678, 466 x 678, 466 x 212, and 867 x 669 before its real size, folded
 * or not. So every Duo launch is held, in any orientation, until iOS reports
 * an inset, `innerWidth` and `innerHeight` have reached the layout's size, and
 * `data-side-bar` agrees with that inset; a saved strip width never counts as
 * reported. On every phone the limits count from the first frame, not from
 * when the script runs, because on a slow load the first frame can come
 * seconds later and iOS reports its insets only after it.
 */
export const safeAreaLaunchScript = `(() => {
    const duo = screen.width === 466;

    if (navigator.standalone !== true) return;
    if (!duo && !matchMedia('(orientation: portrait)').matches) return;
    const key = 'betterBudgetSafeAreaTop';
    const sideKey = 'betterBudgetSideInset';
    const fenceKey = 'betterBudgetFencedScreen';
    const root = document.documentElement;
    const probe = document.createElement('div');
    const store = (name, value) => { try { localStorage.setItem(name, String(value)); } catch {} };
    const load = (name) => { try { return localStorage.getItem(name); } catch { return null; } };
    const read = () => {
        const box = probe.getBoundingClientRect();
        const fenced = innerWidth > 0 && screen.width < 760 ? screen.width - innerWidth : 0;

        return { top: box.height, side: fenced >= 44 ? fenced : box.width, fenced: fenced >= 44 };
    };
    const awaitFence = Number(load(fenceKey)) === screen.width && (!duo || innerWidth <= screen.width);
    const fullCover = matchMedia('(device-width: 466px) and (width: 466px)');

    if (load(fenceKey)) {
        root.setAttribute('data-fence-launch', '');
        setTimeout(() => root.removeAttribute('data-fence-launch'), 3000);
    }
    addEventListener('resize', () => {
        setTimeout(() => {
            if (read().fenced) store(fenceKey, screen.width);
        }, 1000);
    });
    const settled = (state) => {
        if (awaitFence) return state.fenced;
        if (duo) {
            const reported = (state.top > 0 || state.side > 0) && !state.fenced;
            const grown = innerWidth >= root.clientWidth && innerHeight >= root.clientHeight;
            const strip = innerWidth < 760 && state.side > state.top;

            return reported && grown && strip === root.hasAttribute('data-side-bar');
        }
        return state.top > 0 || state.side > 0;
    };
    const complete = (state) => settled(state) && !(state.side > 0 && !state.fenced && !awaitFence);
    const finish = (state) => {
        probe.remove();
        root.removeAttribute('data-safe-area-pending');
        root.style.removeProperty('--safe-area-top-launch');
        if (state.top > 0) store(key, state.top);
        else if (state.side > 0) store(sideKey, 1);
        setTimeout(() => {
            if (read().fenced) store(fenceKey, screen.width);
            else if (fullCover.matches) { try { localStorage.removeItem(fenceKey); } catch {} }
        }, 1000);
    };

    probe.style.cssText = 'position:fixed;top:0;width:max(env(safe-area-inset-left),env(safe-area-inset-right));height:env(safe-area-inset-top);visibility:hidden;pointer-events:none';
    root.append(probe);
    const initial = read();

    if (complete(initial)) return finish(initial);
    let shown = settled(initial);

    if (!shown) {
        const saved = Number(load(key)) || 0;
        const sided = load(sideKey) === '1';

        if (saved > 0 && !sided && !awaitFence && !duo) root.style.setProperty('--safe-area-top-launch', saved + 'px');
        else root.setAttribute('data-safe-area-pending', '');
    }
    const hold = awaitFence ? 1500 : 600;
    let startedAt = null;
    const check = () => {
        const state = read();

        if (startedAt === null) startedAt = performance.now();
        const elapsed = performance.now() - startedAt;

        if (!shown && (settled(state) || elapsed >= hold)) {
            shown = true;
            root.removeAttribute('data-safe-area-pending');
        }
        if (!complete(state) && elapsed < 3000) return requestAnimationFrame(check);
        finish(state);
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
 * the same way, because the inset can arrive after the page starts. Until
 * `data-launched` is set a second after the page starts, `tokens.css` hides any
 * installed-app frame laid out 466 px wide without the side-bar mark, which is
 * the Duo cover before its strip layout applies. That second and the launch's
 * 800 ms count from the first frame.
 * The installed app also saves the cover's inset, and a later launch there has
 * the mark and `--side-bar-cover` from the start, so its first layout already
 * leaves room for the strip however late iOS reports the inset. A touch while
 * iOS reports no inset drops the saved value.
 */
export const islandSideScript = `(() => {
    const root = document.documentElement;
    const probe = document.createElement('div');

    probe.style.cssText = 'position:fixed;top:0;width:env(safe-area-inset-right);height:env(safe-area-inset-top);visibility:hidden;pointer-events:none';
    const coverKey = 'betterBudgetCoverInset';
    const cover = matchMedia('(orientation: portrait) and (width: 466px)');
    const narrowCover = matchMedia('(orientation: portrait) and (width: 382px)');
    let saved = 0;

    if (navigator.standalone === true) {
        try { saved = Number(localStorage.getItem(coverKey)) || 0; } catch {}
    }
    const mark = () => {
        const angle = screen.orientation ? screen.orientation.angle : Number(window.orientation) || 0;

        root.append(probe);
        const box = probe.getBoundingClientRect();

        probe.remove();

        const inset = innerWidth < 760 && box.width >= 44 && box.width > box.height;

        if (inset && cover.matches && box.width !== saved) {
            saved = box.width;
            try { localStorage.setItem(coverKey, String(saved)); } catch {}
        }
        if (saved > 0) root.style.setProperty('--side-bar-cover', saved + 'px');
        else root.style.removeProperty('--side-bar-cover');

        root.setAttribute('data-island', angle === 90 ? 'left' : angle === 270 || angle === -90 ? 'right' : 'top');
        if (inset || (saved > 0 && (cover.matches || narrowCover.matches))) root.setAttribute('data-side-bar', 'right');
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

    const launch = () => {
        remark();
        setTimeout(() => root.setAttribute('data-launched', ''), 1000);
    };

    mark();
    requestAnimationFrame(launch);
    window.addEventListener('resize', remark);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', remark);
    if (screen.orientation) screen.orientation.addEventListener('change', remark);
    else window.addEventListener('orientationchange', remark);
    window.addEventListener('pointerdown', () => {
        if (!saved) return;
        root.append(probe);
        const reported = probe.getBoundingClientRect().width;

        probe.remove();
        if (reported >= 44 || !(cover.matches || narrowCover.matches)) return;
        saved = 0;
        try { localStorage.removeItem(coverKey); } catch {}
        mark();
    }, { capture: true, passive: true });
})();`;
