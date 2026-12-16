function Reindeer({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path d='M4 13c6-3 14-3 20-1l5-8 5 1 4 3-1 2-5 1-4 8c-2 3-16 4-22 1Z' />
            <path
                d='M7 18 1 26M10 19l-4 9M23 19l7 5M21 19l9 8M30 4l-3-6M30 4l2-7M28 0l-4-1M31 0l4-2M4 13l-3-2'
                fill='none'
                stroke='currentColor'
                strokeWidth='1.8'
                strokeLinecap='round'
            />
        </g>
    );
}

/**
 * Santa's sleigh, which crosses the Budget summary card behind its amount now
 * and then.
 */
export function SantaFlyby() {
    return (
        <span className='christmas-sleigh'>
            <svg viewBox='0 -6 160 48' fill='currentColor'>
                <path d='M4 14c5-1 8 2 9 7h25c5 0 7-4 8-8l5 1c0 9-4 16-12 16H18C9 30 6 23 4 14Z' />
                <path
                    d='M8 36h38c5 0 8-2 9-5M18 30v6M38 30v6'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='1.8'
                    strokeLinecap='round'
                />
                <path d='M26 21c-1-8 1-12 6-13 5 0 8 5 8 13Z' />
                <circle cx='32' cy='5' r='4' />
                <path d='M28 3c1-5 5-6 8-4l-5-3c-4 0-6 3-6 7Z' />
                <path d='M10 20c-3-8 0-14 6-14s9 7 7 15Z' />
                <path
                    d='M38 13c24 8 40 4 108-1'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='1'
                />
                <Reindeer x={74} y={2} />
                <Reindeer x={116} y={-1} />
            </svg>
        </span>
    );
}

/**
 * The sleigh Better Buddy flies home in. It fills his spaceship's box, with
 * its underside where the ship's beam begins.
 */
export function BuddySleigh() {
    return (
        <svg
            className='buddy-ship-hull'
            viewBox='0 0 384 376'
            stroke='#1b2440'
            strokeWidth='5'
            strokeLinejoin='round'
            strokeLinecap='round'
        >
            <path
                d='M222 128q-34-70 22-92 60-12 74 40 8 34-12 60Z'
                fill='#3c8465'
            />
            <path d='M236 46q22 14 52-8l-8-18q-22 10-44 4Z' fill='#e2b04a' />
            <rect x='140' y='76' width='66' height='60' rx='6' fill='#f3f7f5' />
            <path
                d='M173 76v60M173 76q-26-4-20-18t20 18q26-4 20-18t-20 18'
                fill='none'
                stroke='#d2343c'
                strokeWidth='8'
            />
            <path
                d='M34 92q-18-34 12-42 30-4 26 24-2 14-14 14 18 44 82 44h150q52 0 62-62 24-4 22 22-8 74-44 108-22 22-60 22H142q-48 0-74-40-22-36-34-90Z'
                fill='#d2343c'
            />
            <path
                d='M76 138q26 22 66 22h150q36 0 58-18'
                fill='none'
                stroke='#e2b04a'
                strokeWidth='9'
            />
            <path
                d='M130 224v28M254 224v28'
                fill='none'
                stroke='#b0822a'
                strokeWidth='10'
            />
            <path
                d='M52 226q4 28 40 28h226q36 0 36-34'
                fill='none'
                stroke='#1b2440'
                strokeWidth='17'
            />
            <path
                d='M52 226q4 28 40 28h226q36 0 36-34'
                fill='none'
                stroke='#e2b04a'
                strokeWidth='9'
            />
        </svg>
    );
}
