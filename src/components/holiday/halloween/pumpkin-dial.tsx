/** The pull-to-refresh pumpkin, which turns with the pull and then spins. */
export function PumpkinDial() {
    return (
        <svg className='halloween-dial' viewBox='-12 -12 24 24'>
            <path d='M0-7Q0-10 3-11' stroke='#5f8f4e' />
            <g fill='#f28c38' stroke='#d06a1c'>
                <ellipse cx='-5' cy='1.5' rx='5' ry='7' />
                <ellipse cx='5' cy='1.5' rx='5' ry='7' />
                <ellipse cx='0' cy='1.5' rx='4.5' ry='7.8' />
            </g>
            <path
                d='M-5 1 -3.2-2-1.4 1ZM1.4 1 3.2-2 5 1ZM-5 4Q0 8 5 4 0 5.5-5 4Z'
                fill='#5a2a10'
            />
        </svg>
    );
}
