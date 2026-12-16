function HatShape() {
    return (
        <>
            <path
                d='M14 62C18 34 34 12 58 8c20-3 36 8 41 27-9-6-17-7-24-4 8 8 12 18 13 31Z'
                fill='#d2343c'
            />
            <path
                d='M62 31c8 8 12 18 13 31h13c-1-13-5-23-13-31-5-2-9-2-13 0Z'
                fill='#a9232c'
            />
            <circle
                cx='99'
                cy='38'
                r='10'
                fill='#fff'
                stroke='#d5dfdc'
                strokeWidth='2'
            />
            <rect
                x='5'
                y='55'
                width='92'
                height='20'
                rx='10'
                fill='#fff'
                stroke='#d5dfdc'
                strokeWidth='2'
            />
        </>
    );
}

/** The logo's Santa hat, drawn in `BrandMark`'s own SVG coordinates. */
export function LogoSantaHat() {
    return (
        <g transform='translate(520 15) rotate(6) scale(2.75)'>
            <HatShape />
        </g>
    );
}

/** Better Buddy's Santa hat and scarf, in his artwork's 256 px square. */
export function BuddySantaOutfit() {
    return (
        <svg className='christmas-outfit' viewBox='0 0 256 256'>
            <path d='M84 146 78 190q8 5 17 2l6-44Z' fill='#b92831' />
            <path d='m81 170-1.200 9q8 4 17 2l1.200-9q-8 2-17-2Z' fill='#fff' />
            <path
                d='M82 137q46 17 92 0 6 8 0 16-46 17-92 0-6-8 0-16Z'
                fill='#d2343c'
            />
            <path
                d='m104 143-2 16 10 2 2-16ZM142 145l2 16 10-2-2-16Z'
                fill='#fff'
            />
            <g transform='translate(64 -8) rotate(-3) scale(1.2)'>
                <HatShape />
            </g>
        </svg>
    );
}
