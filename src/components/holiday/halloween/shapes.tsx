/** A smiling ghost in a 48 by 56 box. */
export function GhostShape() {
    return (
        <>
            <path
                d='M24 3C11 3 6 13 6 25V50q5 5 9 0 5 6 9 0 4 6 9 0 4 5 9 0V25C42 13 37 3 24 3Z'
                fill='#fff'
                stroke='#cbbbe8'
                strokeWidth='1.6'
            />
            <path
                d='M18 27q6 7 12 0'
                fill='none'
                stroke='#54408a'
                strokeWidth='2.2'
                strokeLinecap='round'
            />
            <g fill='#54408a'>
                <ellipse cx='17' cy='20' rx='2.4' ry='3.2' />
                <ellipse cx='31' cy='20' rx='2.4' ry='3.2' />
            </g>
            <g fill='#ffc1b0'>
                <circle cx='12' cy='26' r='2.6' />
                <circle cx='36' cy='26' r='2.6' />
            </g>
        </>
    );
}

/** A leafless tree about 70 units tall, rooted at the origin. */
export function BareTree() {
    return (
        <path
            d='M0 8V-34M0-34-16-60M0-34 14-64M0-18 22-36M-9-49-24-52M8-51 20-54M0-26-20-34'
            fill='none'
            stroke='#cdbfe8'
            strokeWidth='6'
            strokeLinecap='round'
        />
    );
}
