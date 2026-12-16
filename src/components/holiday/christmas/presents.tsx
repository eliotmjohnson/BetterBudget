'use client';

import { useHoliday } from '../holiday-context';
import { presentCount } from './dates';

const wrappings = [
    { paper: '#d2343c', ribbon: '#fff' },
    { paper: '#e2b04a', ribbon: '#b92831' },
    { paper: '#3c8465', ribbon: '#e9c46a' },
    { paper: '#8fb8e8', ribbon: '#fff' },
    { paper: '#fff', ribbon: '#d2343c' }
];
const rows = [
    { y: 2, spots: [-16, 17, -35, 36, -53, 54] },
    { y: 13, spots: [0, -22, 23, -43, 45, -63, 65] },
    { y: 25, spots: [-10, 12, -31, 33, -52, 54, 74, -73] },
    { y: 37, spots: [1, -20, 22, -41] }
];
const presents = rows.flatMap(({ y, spots }, row) =>
    spots.map((x, spot) => {
        const look = row * 3 + spot;

        return {
            x,
            y,
            width: 13 + ((look * 5) % 7),
            height: 10 + ((look * 3) % 6),
            ...(wrappings[look % wrappings.length] ?? wrappings[0])
        };
    })
);

/** The pile under the tree, whose trunk meets the snow at `x`, `y`. */
export function ChristmasPresents({ x, y }: { x: number; y: number }) {
    const date = useHoliday()?.date ?? '';

    return (
        <g transform={`translate(${x} ${y})`}>
            {presents.slice(0, presentCount(date)).map((present) => (
                <g
                    key={`${present.x}:${present.y}`}
                    transform={`translate(${present.x} ${present.y})`}
                >
                    <rect
                        x={-present.width / 2}
                        y={-present.height}
                        width={present.width}
                        height={present.height}
                        rx='1.500'
                        fill={present.paper}
                        stroke='rgb(28 64 48 / 22%)'
                        strokeWidth='.8'
                    />
                    <path
                        d={`M0 0v${-present.height}m0 0c-5-1-5-5-2.500-5s2.500 5 2.500 5 0-5 2.500-5 2.500 4-2.500 5`}
                        fill='none'
                        stroke={present.ribbon}
                        strokeWidth='2'
                    />
                </g>
            ))}
        </g>
    );
}
