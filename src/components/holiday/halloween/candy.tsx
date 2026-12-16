import { fallingPieces } from '../falling-pieces';
import type { HolidayMoment } from '../theme';

export function CandyCornPattern({ id }: { id: string }) {
    return (
        <pattern
            id={id}
            width='30'
            height='30'
            patternUnits='userSpaceOnUse'
            patternTransform='rotate(38)'
        >
            <rect width='30' height='30' fill='#fff0cf' />
            <rect width='10' height='30' fill='#f07f2e' />
            <rect x='10' width='10' height='30' fill='#fbc544' />
        </pattern>
    );
}

function CandyCorn() {
    return (
        <>
            <path
                d='M0-11C4-11 10 5 10 8 10 12-10 12-10 8-10 5-4-11 0-11Z'
                fill='#f07f2e'
            />
            <path d='M-8.8 4H8.8L10 8C10 12-10 12-10 8Z' fill='#fbc544' />
            <path
                d='M0-11C2-11 4-7 5.6-4H-5.6C-4-7-2-11 0-11Z'
                fill='#fff6e3'
            />
        </>
    );
}

function WrappedCandy({ color }: { color: string }) {
    return (
        <>
            <path d='M-5 0-11-5V5ZM5 0 11-5V5Z' fill={color} />
            <circle r='6' fill={color} />
            <path
                d='M-3.5-3.5Q1 0-2 5M1.5-5Q5 0 2.5 5'
                fill='none'
                stroke='#fff'
                strokeWidth='1.6'
            />
        </>
    );
}

const candies = [
    <CandyCorn key='corn' />,
    <WrappedCandy key='purple' color='#7a52c7' />,
    <CandyCorn key='corn-again' />,
    <WrappedCandy key='green' color='#6fae4a' />
];

/** A shower of candy. */
export function HalloweenCelebration({ moment }: { moment: HolidayMoment }) {
    return fallingPieces.map(({ id, style }) => (
        <svg
            key={`${moment}-${id}`}
            className='holiday-piece'
            style={style}
            viewBox='-12 -12 24 24'
        >
            {candies[id % candies.length]}
        </svg>
    ));
}
