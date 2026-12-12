
import type { TilePixelLookup } from "../types/Tile";
import type { MapData } from "../types/MapData";
import type { Selection } from "../types/Selection";

export function buildTerrainMap(
    lookup: TilePixelLookup,
    mapData: MapData,
    selection: Selection
): ImageData {
    const imageData = new ImageData(
        lookup.width,
        lookup.height,
    );
    const selectedTerritoryNames =
        selection?.type === "tiles"
            ? new Set(selection.tiles
                .filter((tile) => tile.type === "territory")
                .map((territory) => territory.name))
            : null;

    for (let i = 0; i < lookup.tileIds.length; i++) {
        const territoryIndex = lookup.tileIds[i];

        if (territoryIndex === -1) {
            continue;
        }

        const territory = lookup.tiles[territoryIndex];

        if (territory.type !== "territory") {
            continue;
        }

        const terrain = mapData.Terrains[territory.terrain - 1];

        if (!terrain) {
            continue;
        }

        const pixel = i * 4;
        
        let r, g, b: number;

        if (
            (selection?.type === "tile" &&
                (selection.tile.type !== "territory" ||
                    selection.tile.name !== territory.name)) ||
            (selectedTerritoryNames !== null &&
                !selectedTerritoryNames.has(territory.name)) ||
            (selection?.type === "nation" &&
                selection.nation.name !== territory.nation)
        ) {
          [r, g, b] = [255, 255, 255]
        } else {
          [r, g, b] = terrain.Color;
        }
        
        imageData.data[pixel] = r;
        imageData.data[pixel + 1] = g;
        imageData.data[pixel + 2] = b;
        imageData.data[pixel + 3] = 255;
    }

    return imageData;
}