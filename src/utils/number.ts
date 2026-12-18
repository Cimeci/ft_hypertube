export const formatCounter = (counter: number): string => {
    if (counter > 1000000) return `${(Math.floor(counter / 100000) / 10).toFixed(1)}M`;
    if (counter > 1000) return `${(Math.floor(counter / 100) / 10).toFixed(1)}K`;
    return `${counter}`;
}