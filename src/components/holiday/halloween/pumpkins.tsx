'use client';

import { useHoliday } from '../holiday-context';
import { pumpkinCount } from './dates';

const rows = [
    { y: 4, spots: [-12, 14, -38, 40, -64, 66, -88] },
    { y: 16, spots: [1, -25, 27, -51, 53, -77, 79, 103] },
    { y: 29, spots: [-13, 13, -39, 39, -65, 65, -90, 91] },
    { y: 42, spots: [0, -26, 26, -52, 52, -78, 78, 102] }
];
const skins = ['#f28c38', '#ee7a2b', '#f59f4a'];
const pumpkins = rows.flatMap(({ y, spots }, row) =>
    spots.map((x, spot) => {
        const look = row * 3 + spot;

        return {
            x,
            y,
            scale: 0.88 + ((look * 5) % 7) * 0.05,
            skin: skins[look % skins.length]
        };
    })
);

/** A jack-o'-lantern about 24 units wide, standing on the origin. */
export function PumpkinShape({ skin = '#f28c38' }: { skin?: string }) {
    return (
        <>
            <path
                d='M0-15Q0-19 4-20'
                fill='none'
                stroke='#5f8f4e'
                strokeWidth='3'
                strokeLinecap='round'
            />
            <g fill={skin} stroke='#c9651c' strokeWidth='.8'>
                <ellipse cx='-6' cy='-8' rx='6' ry='7.5' />
                <ellipse cx='6' cy='-8' rx='6' ry='7.5' />
                <ellipse cx='0' cy='-8' rx='5.5' ry='8.2' />
            </g>
            <path
                d='M-6-8.5-4-12-2-8.5ZM2-8.5 4-12 6-8.5ZM-6.5-6Q0-.5 6.5-6 0-3.8-6.5-6Z'
                fill='#ffe27a'
            />
        </>
    );
}

/** The patch on the hill: one more jack-o'-lantern each day of October. */
export function PumpkinPatch({ x, y }: { x: number; y: number }) {
    const count = pumpkinCount(useHoliday()?.date ?? '');
    const shown = pumpkins.slice(0, count);

    return (
        <g transform={`translate(${x} ${y})`}>
            {shown.map((pumpkin) => (
                <g
                    key={`${pumpkin.x}:${pumpkin.y}`}
                    transform={`translate(${pumpkin.x} ${pumpkin.y}) scale(${pumpkin.scale})`}
                >
                    <PumpkinShape skin={pumpkin.skin} />
                </g>
            ))}
        </g>
    );
}
