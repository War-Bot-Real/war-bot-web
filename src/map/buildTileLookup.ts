
import type { Territory, Sea, Tile, TilePixelLookup } from "../types/Tile";
import { parseLocation } from "./parseLocation";

const WHITE: [number, number, number] = [255, 255, 255];
const SEA_COLOR: [number, number, number] = [112, 146, 190];

function isColor(
    pixels: Uint8ClampedArray,
    index: number,
    color: [number, number, number]
): boolean {
    return (
        pixels[index] === color[0] &&
        pixels[index + 1] === color[1] &&
        pixels[index + 2] === color[2]
    );
}

export function buildTileLookup(
    mapImageData: ImageData,
    territories: Territory[],
    seasImageData?: ImageData,
    seas: Sea[] = []
): TilePixelLookup {
    const { width, height } = mapImageData;

    if (seasImageData && (seasImageData.width !== width || seasImageData.height !== height)) {
        throw new Error("Map and seas images must have identical dimensions.");
    }

    if (seas.length > 0 && !seasImageData) {
        throw new Error("A seas image is required when sea tiles are provided.");
    }

    const tileTerritories = territories.map(territory => ({
        ...territory,
        type: "territory" as const,
    }));
    const tileSeas = seas.map(sea => ({
        ...sea,
        type: "sea" as const,
    }));
    const tiles: Tile[] = [...tileTerritories, ...tileSeas];

    const tileIds = new Int32Array(width * height);
    tileIds.fill(-1);

    const queueX = new Int32Array(width * height);
    const queueY = new Int32Array(width * height);

    function floodFill(
        imageData: ImageData,
        color: [number, number, number],
        tileIndex: number,
        name: string,
        locations: string[][]
    ) {
        const { data } = imageData;

        for (const [startX, startY] of parseLocation(locations)) {
            if (
                startX < 0 || startX >= width ||
                startY < 0 || startY >= height
            ) {
                console.warn(`Invalid location for ${name}:`, startX, startY);
                continue;
            }

            const startIndex = startY * width + startX;

            if (tileIds[startIndex] !== -1) continue;

            if (!isColor(data, startIndex * 4, color)) {
                console.warn(`Location for ${name} has incorrect color:`, startX, startY);
                continue;
            }

            let head = 0;
            let tail = 0;

            queueX[tail] = startX;
            queueY[tail] = startY;
            tail++;

            tileIds[startIndex] = tileIndex;

            while (head < tail) {
                const x = queueX[head];
                const y = queueY[head];
                head++;

                const neighbors = [
                    [x + 1, y],
                    [x - 1, y],
                    [x, y + 1],
                    [x, y - 1],
                ];

                for (const [nx, ny] of neighbors) {
                    if (
                        nx < 0 || nx >= width ||
                        ny < 0 || ny >= height
                    ) continue;

                    const neighborIndex = ny * width + nx;

                    if (tileIds[neighborIndex] !== -1) continue;

                    if (!isColor(data, neighborIndex * 4, color)) continue;

                    tileIds[neighborIndex] = tileIndex;

                    queueX[tail] = nx;
                    queueY[tail] = ny;
                    tail++;
                }
            }
        }
    }

    // Process territories first.
    territories.forEach((territory, index) => {
        floodFill(
            mapImageData,
            WHITE,
            index,
            territory.name,
            territory.location
        );
    });

    // Process seas afterward, preserving territory assignments.
    if (seasImageData) {
        seas.forEach((sea, index) => {
            floodFill(
                seasImageData,
                SEA_COLOR,
                territories.length + index,
                sea.name,
                sea.location
            );
        });
    }

    return {
        width,
        height,
        tileIds,
        tiles,
    };
}