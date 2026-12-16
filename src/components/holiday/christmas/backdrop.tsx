import { ChristmasPresents } from './presents';

interface Pine {
    x: number;
    base: number;
    height: number;
}

const farPines: Pine[] = [
    { x: 40, base: 214, height: 96 },
    { x: 118, base: 208, height: 118 },
    { x: 262, base: 204, height: 90 },
    { x: 392, base: 208, height: 112 },
    { x: 500, base: 214, height: 88 },
    { x: 588, base: 212, height: 124 },
    { x: 668, base: 208, height: 92 },
    { x: 742, base: 206, height: 110 },
    { x: 900, base: 208, height: 100 },
    { x: 1010, base: 212, height: 122 },
    { x: 1130, base: 214, height: 90 },
    { x: 1250, base: 210, height: 116 },
    { x: 1392, base: 206, height: 98 }
];
const nearPines: Pine[] = [
    { x: 76, base: 244, height: 130 },
    { x: 196, base: 240, height: 100 },
    { x: 330, base: 240, height: 140 },
    { x: 452, base: 244, height: 104 },
    { x: 556, base: 244, height: 136 },
    { x: 650, base: 242, height: 96 },
    { x: 972, base: 244, height: 108 },
    { x: 1074, base: 246, height: 142 },
    { x: 1200, base: 244, height: 104 },
    { x: 1330, base: 240, height: 136 }
];
const decoratedPine: Pine = { x: 826, base: 246, height: 158 };
const ornaments = [
    { x: -9, y: 0.36, color: '#d2343c' },
    { x: 8, y: 0.45, color: '#e2b04a' },
    { x: -16, y: 0.6, color: '#e2b04a' },
    { x: 14, y: 0.64, color: '#d2343c' },
    { x: -2, y: 0.7, color: '#8fb8e8' },
    { x: -26, y: 0.84, color: '#d2343c' },
    { x: 6, y: 0.87, color: '#e2b04a' },
    { x: 28, y: 0.86, color: '#8fb8e8' }
];
const pineTier = (top: number, half: number, height: number) =>
    `M0 ${top}L${half} ${top + height}Q0 ${top + height + half * 0.22} ${-half} ${top + height}Z`;

/** A snow-capped pine. `snowOutline` keeps its snow visible on white. */
export function PineTree({
    pine,
    color,
    snowOutline
}: {
    pine: Pine;
    color: string;
    snowOutline?: string;
}) {
    const { x, base, height } = pine;
    const half = height * 0.3;
    const cap = `M0 -2L${half * 0.3} ${height * 0.18}Q${half * 0.12} ${height * 0.13} 0 ${height * 0.18}Q${-half * 0.14} ${height * 0.13} ${-half * 0.3} ${height * 0.18}Z`;

    return (
        <g transform={`translate(${x} ${base - height})`}>
            <rect
                x={-height * 0.035}
                y={height * 0.88}
                width={height * 0.07}
                height={height * 0.14}
                fill='#b3a596'
            />
            <g
                fill={color}
                stroke={color}
                strokeWidth='4'
                strokeLinejoin='round'
            >
                <path d={pineTier(height * 0.46, half, height * 0.44)} />
                <path d={pineTier(height * 0.22, half * 0.76, height * 0.4)} />
                <path d={pineTier(0, half * 0.52, height * 0.36)} />
            </g>
            {snowOutline ? (
                <path
                    d={cap}
                    fill={snowOutline}
                    stroke={snowOutline}
                    strokeWidth='5.4'
                    strokeLinejoin='round'
                />
            ) : null}
            <path
                d={cap}
                fill='#fff'
                stroke='#fff'
                strokeWidth='3'
                strokeLinejoin='round'
            />
        </g>
    );
}

function DecoratedPine() {
    const { x, base, height } = decoratedPine;

    return (
        <>
            <PineTree pine={decoratedPine} color='#6fa58c' />
            <g transform={`translate(${x} ${base - height})`}>
                {ornaments.map((ornament) => (
                    <circle
                        key={`${ornament.x}:${ornament.y}`}
                        cx={ornament.x}
                        cy={ornament.y * height}
                        r='4'
                        fill={ornament.color}
                    />
                ))}
                <path
                    d='M0-17 3.6-7.4 13.800-7 5.800-.6 8.600 9.300 0 3.600-8.600 9.300-5.800-.6-13.800-7-3.600-7.400Z'
                    fill='#e2b04a'
                />
            </g>
        </>
    );
}

/**
 * Snowfall over a pine skyline, with one more present under the decorated tree
 * each day of December until Christmas.
 */
export function ChristmasBackdrop() {
    return (
        <>
            <span className='christmas-snow christmas-snow--far' />
            <svg
                className='christmas-trees'
                viewBox='0 0 1440 300'
                preserveAspectRatio='xMidYMax slice'
            >
                {farPines.map((pine) => (
                    <PineTree key={pine.x} pine={pine} color='#c6dbd1' />
                ))}
                <path
                    d='M0 216Q180 190 400 210T800 206T1180 214T1440 204V300H0Z'
                    fill='#eef5f2'
                />
                {nearPines.map((pine) => (
                    <PineTree key={pine.x} pine={pine} color='#a3c6b5' />
                ))}
                <DecoratedPine />
                <path
                    d='M0 246Q220 224 470 244T940 240T1440 242V300H0Z'
                    fill='#fff'
                />
                <ChristmasPresents x={decoratedPine.x} y={decoratedPine.base} />
            </svg>
            <span className='christmas-snow christmas-snow--near' />
        </>
    );
}
