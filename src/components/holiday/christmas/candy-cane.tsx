export function CandyCanePattern({ id }: { id: string }) {
    return (
        <pattern
            id={id}
            width='22'
            height='22'
            patternUnits='userSpaceOnUse'
            patternTransform='rotate(38)'
        >
            <rect width='22' height='22' fill='#fdf3f1' />
            <rect width='11' height='22' fill='#d4474d' />
        </pattern>
    );
}
