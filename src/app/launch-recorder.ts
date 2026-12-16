export const LAUNCH_RECORDER_SWITCH_KEY = 'betterBudgetLaunchRecorder';
export const LAUNCH_RECORDER_LOG_KEY = 'betterBudgetLaunchLog';

/**
 * Temporary inline head script that records how a launch is laid out, to find
 * the folded iPhone Duo's launch snap. It does nothing unless Settings switched
 * it on for this device. Each change of size, insets, installed-app state,
 * `html` attributes, or header width is logged for 4 s from the first frame,
 * and again from each return to view. Each sample runs in a task queued by an
 * animation frame, so it follows that frame's drawing. A launch is `snapped`
 * when the visible header's width or top padding changed or a visible page 466
 * px wide left no room for the strip. Requests slower than 800 ms keep their
 * connection timings. The log stays in this device's `localStorage`, holds no
 * budget data, and keeps 12 launches, dropping the oldest that did not snap
 * first.
 */
export const launchRecorderScript = `(() => {
    const switchKey = '${LAUNCH_RECORDER_SWITCH_KEY}';
    const logKey = '${LAUNCH_RECORDER_LOG_KEY}';
    const load = (key) => { try { return localStorage.getItem(key); } catch { return null; } };

    if (load(switchKey) !== 'on') return;
    const root = document.documentElement;
    const now = () => Math.round(performance.now());
    const matches = (query) => matchMedia(query).matches ? 1 : 0;
    const history = (() => { try { return JSON.parse(load(logKey)) || []; } catch { return []; } })();
    const previous = history.length ? history[history.length - 1].at : 0;
    const saved = {};

    for (const key of ['betterBudgetSafeAreaTop', 'betterBudgetSideInset', 'betterBudgetFencedScreen', 'betterBudgetCoverInset']) saved[key] = load(key);
    const entry = {
        at: Date.now(),
        sinceLastMin: previous ? Math.round((Date.now() - previous) / 60000) : null,
        path: location.pathname,
        agent: navigator.userAgent,
        scriptAt: now(),
        saved,
        snapped: [],
        rows: []
    };
    const probe = document.createElement('div');
    let last = '';
    let headerWidth = 0;
    let headerTop = -1;
    let frames = 0;
    let marked = false;

    probe.style.cssText = 'position:fixed;top:0;width:env(safe-area-inset-right);height:env(safe-area-inset-top);visibility:hidden;pointer-events:none';
    const log = (row) => { if (entry.rows.length < 200) entry.rows.push(now() + ' ' + row); };
    const flag = (reason) => { if (!entry.snapped.some((item) => item.startsWith(reason))) entry.snapped.push(reason + ' at ' + now()); };
    const sample = () => {
        if (!probe.isConnected) root.append(probe);
        const inset = probe.getBoundingClientRect();
        const main = document.querySelector('.app-main');
        const header = document.querySelector('.mobile-header');
        const visible = document.body ? getComputedStyle(document.body).visibility === 'visible' : false;
        const room = main ? Math.round(parseFloat(getComputedStyle(main).paddingRight)) : -1;
        const width = header ? header.offsetWidth : 0;
        const top = header ? Math.round(parseFloat(getComputedStyle(header).paddingTop)) : 0;
        const attributes = [...root.attributes].filter((item) => item.name !== 'lang').map((item) => item.name.replace('data-', '') + '=' + item.value).join(',');
        const row = [
            visible ? 'VISIBLE' : 'hidden',
            'inner' + innerWidth + 'x' + innerHeight,
            'layout' + root.clientWidth,
            'screen' + screen.width + 'x' + screen.height,
            'view' + (window.visualViewport ? Math.round(visualViewport.width) : '-'),
            'insetR' + Math.round(inset.width),
            'insetT' + Math.round(inset.height),
            'room' + room,
            'header' + width,
            'top' + top,
            'layoutH' + root.clientHeight,
            'nav' + navigator.standalone,
            'standalone' + matches('(display-mode: standalone)'),
            'portrait' + matches('(orientation: portrait)'),
            'doc-' + document.visibilityState,
            'links' + document.querySelectorAll('a[href^="tel:"],a[x-apple-data-detectors]').length,
            '[' + attributes + ']'
        ].join(' ');

        if (visible && width > 0) {
            if (headerWidth > 0 && width !== headerWidth) flag('header ' + headerWidth + '>' + width);
            if (root.clientWidth === 466 && room < 44) flag('no strip room');
            if (headerTop >= 0 && top !== headerTop) flag('top ' + headerTop + '>' + top);
            headerWidth = width;
            headerTop = top;
        }
        if (row !== last) log(row);
        last = row;
    };
    const save = () => {
        entry.frames = frames;
        entry.paints = performance.getEntriesByType('paint').map((item) => item.name + '=' + Math.round(item.startTime)).join(' ');
        const page = performance.getEntriesByType('navigation')[0];

        entry.slow = performance.getEntriesByType('resource').concat(page || []).filter((item) => item.duration > 800).slice(0, 12).map((item) => [
            item.name.split('/').pop().slice(0, 40),
            item.nextHopProtocol,
            'start' + Math.round(item.startTime),
            'dns' + Math.round(item.domainLookupStart) + '-' + Math.round(item.domainLookupEnd),
            'connect' + Math.round(item.connectStart) + '-' + Math.round(item.connectEnd),
            'request' + Math.round(item.requestStart),
            'response' + Math.round(item.responseStart) + '-' + Math.round(item.responseEnd),
            'size' + item.transferSize
        ].join(' '));
        if (page) entry.page = page.type + ' response=' + Math.round(page.responseStart) + '-' + Math.round(page.responseEnd) + ' dom=' + Math.round(page.domContentLoadedEventEnd) + ' load=' + Math.round(page.loadEventEnd);
        let launches = [];

        try { launches = JSON.parse(load(logKey)) || []; } catch {}
        launches = launches.filter((item) => item.at !== entry.at);
        launches.push(entry);
        while (launches.length > 12) {
            const spare = launches.findIndex((item) => item.snapped.length === 0);

            launches.splice(Math.max(0, spare), 1);
        }
        try { localStorage.setItem(logKey, JSON.stringify(launches)); } catch {}
    };
    const fail = (message) => log('ERROR ' + String(message).slice(0, 200));

    addEventListener('error', (event) => fail(event.message || event.error));
    addEventListener('unhandledrejection', (event) => fail(event.reason));
    addEventListener('resize', () => log('resize event'));
    addEventListener('pageshow', (event) => log('pageshow restored=' + event.persisted));
    document.addEventListener('DOMContentLoaded', () => log('document parsed'));
    document.addEventListener('visibilitychange', () => {
        log('now ' + document.visibilityState);
        save();
        if (document.visibilityState === 'visible') watch();
    });
    addEventListener('pagehide', save);
    new MutationObserver(() => {
        const present = root.hasAttribute('data-island');

        if (marked && !present) log('WIPED html attributes');
        marked = present;
    }).observe(root, { attributes: true });
    const channel = new MessageChannel();

    channel.port1.onmessage = sample;
    let watching = false;
    let until = 0;
    const tick = () => {
        frames += 1;
        if (!until) {
            until = now() + 4000;
            log('first frame');
        }
        if (now() < until) {
            channel.port2.postMessage(0);
            return requestAnimationFrame(tick);
        }
        watching = false;
        probe.remove();
        save();
    };
    const watch = () => {
        until = 0;
        if (watching) return;
        watching = true;
        requestAnimationFrame(tick);
    };

    watch();
    setTimeout(save, 1200);
})();`;
