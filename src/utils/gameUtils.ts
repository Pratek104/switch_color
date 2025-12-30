export const getRandomColor = (excludeColor?: string) => {
    const colorValues = [
        '#FF0055', // Red
        '#00AAFF', // Blue
        '#FFCC00', // Yellow
        '#8800FF'  // Purple
    ];

    // If we want to ensure it changes to a DIFFERENT color, filter out the current one.
    const candidates = excludeColor ? colorValues.filter(c => c !== excludeColor) : colorValues;

    const randomIndex = Math.floor(Math.random() * candidates.length);
    return candidates[randomIndex];
};

export const checkCircleCollision = (
    p1: { position: { x: number, y: number }, radius: number },
    p2: { position: { x: number, y: number }, radius: number }
) => {
    const dx = p1.position.x - p2.position.x;
    const dy = p1.position.y - p2.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    return distance < (p1.radius + p2.radius);
};
