'use client';

import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useSideBar } from '@/components/ui/side-bar';

/**
 * A glass button in the folded iPhone Duo's side strip, above the floating
 * plus. It pops in while `visible`. Once shown it stays mounted, hidden while the
 * side bar is away, so the side bar's return replays no animation.
 */
export function StripButton({
    visible,
    label,
    onPress,
    children
}: {
    visible: boolean;
    label: string;
    onPress: () => void;
    children: ReactNode;
}) {
    const sideBar = useSideBar();
    const [arrived, setArrived] = useState(false);

    if (sideBar && visible && !arrived) setArrived(true);
    if (!arrived) return null;

    return createPortal(
        <button
            className='side-strip-button'
            type='button'
            aria-label={label}
            data-visible={visible ? 'true' : 'false'}
            inert={!visible || !sideBar}
            onClick={onPress}
        >
            {children}
        </button>,
        document.querySelector('.app-frame') ?? document.body
    );
}
