'use client';

import { useRef, useState, type ReactNode } from 'react';
import {
    LAUNCH_RECORDER_LOG_KEY,
    LAUNCH_RECORDER_SWITCH_KEY
} from '@/app/launch-recorder';

const HOLD_MS = 700;

function readStored(key: string): string | null {
    try {
        return window.localStorage.getItem(key);
    } catch {
        return null;
    }
}

function launchCounts(): { recorded: number; snapped: number } {
    try {
        const launches = JSON.parse(
            readStored(LAUNCH_RECORDER_LOG_KEY) ?? '[]'
        ) as { snapped: string[] }[];

        return {
            recorded: launches.length,
            snapped: launches.filter(({ snapped }) => snapped.length > 0).length
        };
    } catch {
        return { recorded: 0, snapped: 0 };
    }
}

/**
 * Temporary controls for the launch recorder, opened by holding the version
 * footer. Both the switch and the log stay on this device.
 */
export function LaunchRecorderPanel({
    children,
    onMessage
}: {
    children: ReactNode;
    onMessage: (message: string) => void;
}) {
    const holdRef = useRef(0);
    const [open, setOpen] = useState(false);
    const [recording, setRecording] = useState(false);
    const [counts, setCounts] = useState({ recorded: 0, snapped: 0 });
    const cancelHold = () => window.clearTimeout(holdRef.current);
    const startHold = () => {
        cancelHold();
        holdRef.current = window.setTimeout(() => {
            setRecording(readStored(LAUNCH_RECORDER_SWITCH_KEY) === 'on');
            setCounts(launchCounts());
            setOpen(true);
        }, HOLD_MS);
    };
    const toggleRecording = () => {
        try {
            if (recording)
                window.localStorage.removeItem(LAUNCH_RECORDER_SWITCH_KEY);
            else window.localStorage.setItem(LAUNCH_RECORDER_SWITCH_KEY, 'on');
            setRecording(!recording);
        } catch {
            onMessage('This device could not save that setting.');
        }
    };
    const copyLog = async () => {
        try {
            await navigator.clipboard.writeText(
                readStored(LAUNCH_RECORDER_LOG_KEY) ?? '[]'
            );
            onMessage('Launch log copied.');
        } catch {
            onMessage('The launch log could not be copied.');
        }
    };

    return (
        <>
            <div
                onPointerDown={startHold}
                onPointerUp={cancelHold}
                onPointerCancel={cancelHold}
                onPointerLeave={cancelHold}
            >
                {children}
            </div>
            {open ? (
                <div className='launch-recorder' role='group'>
                    <p role='status'>
                        Launch recorder {recording ? 'on' : 'off'}:{' '}
                        {counts.recorded} recorded, {counts.snapped} snapped
                    </p>
                    <button
                        type='button'
                        className='soft-button'
                        onClick={toggleRecording}
                    >
                        {recording ? 'Stop recording' : 'Record launches'}
                    </button>
                    <button
                        type='button'
                        className='soft-button'
                        onClick={() => void copyLog()}
                    >
                        Copy log
                    </button>
                </div>
            ) : null}
        </>
    );
}
