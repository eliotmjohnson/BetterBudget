function WitchHat() {
    return (
        <>
            <ellipse cx='50' cy='66' rx='58' ry='11' fill='#4a2f86' />
            <path
                d='M17 64C29 46 33 26 43 12 51 0 70-5 86 6 76 5 70 12 72 22 74 38 78 52 84 64 66 72 34 72 17 64Z'
                fill='#6a45b5'
            />
            <path
                d='M60 69C64 50 60 28 68 14 69 8 76 3 86 6 76 5 70 12 72 22 74 38 78 52 84 64Q74 68 60 69Z'
                fill='#553599'
            />
            <path
                d='M17 64 25 50Q50 60 78 50L84 64Q50 76 17 64Z'
                fill='#f28c38'
            />
            <rect
                x='42'
                y='54'
                width='17'
                height='16'
                rx='3'
                fill='none'
                stroke='#ffd45e'
                strokeWidth='4'
            />
        </>
    );
}

/** The logo's witch hat, drawn in `BrandMark`'s own SVG coordinates. */
export function LogoWitchHat() {
    return (
        <g transform='translate(520 10) rotate(6) scale(2.75)'>
            <WitchHat />
        </g>
    );
}

/** Better Buddy's witch hat and cape, in his artwork's 256 px square. */
export function BuddyWitchOutfit() {
    return (
        <svg className='halloween-outfit' viewBox='0 0 256 256'>
            <path
                d='M88 139C66 148 52 172 44 214q10-7 17 0 5-9 15-4 2-34 22-57Z'
                fill='#6a45b5'
            />
            <path
                d='M168 139c22 9 36 33 44 75q-10-7-17 0-5-9-15-4-2-34-22-57Z'
                fill='#553599'
            />
            <path
                d='M82 136q46 17 92 0 7 8 0 17-46 17-92 0-7-9 0-17Z'
                fill='#4a2f86'
            />
            <circle cx='128' cy='154' r='10' fill='#f28c38' />
            <path
                d='m122 153 2.5-4 2.5 4Zm7 0 2.5-4 2.5 4Zm-7 4q6 5 12 0-6 2-12 0Z'
                fill='#5a2a10'
            />
            <g transform='translate(66 -4) rotate(-3) scale(1.2)'>
                <WitchHat />
            </g>
        </svg>
    );
}
