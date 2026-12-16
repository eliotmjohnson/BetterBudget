const bats = [
    { x: 22, y: 20, scale: 1 },
    { x: 66, y: 8, scale: 0.7 },
    { x: 100, y: 26, scale: 0.82 }
];

/** A bat centered on the origin, 42 units across, in the parent's fill. */
export function BatShape() {
    return (
        <path d='M0-3 2-7 4-3C8-8 14-10 21-8 18-5 17-1 17 3 14 0 11 1 9 5 7 2 5 3 2 9L0 11-2 9C-5 3-7 2-9 5-11 1-14 0-17 3-17-1-18-5-21-8-14-10-8-8-4-3L-2-7Z' />
    );
}

/** Bats that cross the Budget summary card behind its amount now and then. */
export function BatFlyby() {
    return (
        <span className='halloween-bats'>
            <svg viewBox='0 0 124 40' fill='currentColor'>
                {bats.map(({ x, y, scale }) => (
                    <g
                        key={x}
                        transform={`translate(${x} ${y}) scale(${scale})`}
                    >
                        <BatShape />
                    </g>
                ))}
            </svg>
        </span>
    );
}
