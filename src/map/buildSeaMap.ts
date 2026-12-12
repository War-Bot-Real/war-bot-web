
import type { TilePixelLookup } from "../types/Tile";
import type { Nation } from "../types/Nation";
import type { Selection } from "../types/Selection";
import { buildPoliticalMap } from "./buildPoliticalMap";

export function buildSeaMap(
    lookup: TilePixelLookup,
    nations: Nation[],
    selection: Selection,
    gameTime: number,
): ImageData {
    const imageData = buildPoliticalMap(
        lookup,
        nations,
        selection,
        gameTime,
    );

    const selectedSeaNames = new Set<string>();

    if (selection?.type === "tile" && selection.tile.type === "sea") {
        selectedSeaNames.add(selection.tile.name);
    }

    if (selection?.type === "tiles") {
        selection.tiles.forEach((tile) => {
            if (tile.type === "sea") {
                selectedSeaNames.add(tile.name);
            }
        });
    }

    if (selectedSeaNames.size === 0) {
        return imageData;
    }

    for (let i = 0; i < lookup.tileIds.length; i++) {
        const tileIndex = lookup.tileIds[i];

        if (tileIndex === -1) continue;

        const tile = lookup.tiles[tileIndex];

        if (
            tile.type !== "sea" ||
            !selectedSeaNames.has(tile.name)
        ) {
            continue;
        }

        const pixel = i * 4;

        imageData.data[pixel] = 255;
        imageData.data[pixel + 1] = 255;
        imageData.data[pixel + 2] = 255;
        imageData.data[pixel + 3] = 110;
    }

    return imageData;
}