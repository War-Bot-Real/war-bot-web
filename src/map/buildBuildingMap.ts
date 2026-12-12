
import type { Nation } from "../types/Nation";
import type { Selection } from "../types/Selection";
import type { TilePixelLookup } from "../types/Tile";

export function buildBuildingMap(
    lookup: TilePixelLookup,
    nations: Nation[],
    selection: Selection,
    building: string | null
): ImageData {
    const image = new ImageData(lookup.width, lookup.height);

    for (let i = 0; i < lookup.tileIds.length; i++) {
        const territoryId = lookup.tileIds[i];
        if (territoryId === -1) continue;

        const territory = lookup.tiles[territoryId];

        if (territory.type !== "territory") continue;

        const hasBuilding = building !== null &&
            territory.buildings.some(b => b.Name === building);

        const isSelected = selection?.type === "tile"
            ? selection.tile.type === "territory" &&
                selection.tile.name === territory.name
            : selection?.type === "tiles"
                ? selection.tiles.some(t => t.type === "territory" && t.name === territory.name)
                : selection?.type === "nation"
                    ? territory.nation === selection.nation.name
                    : false;

        const nation = nations.find(n => n.name === territory.nation);
        const color = hasBuilding && nation ? nation.color : [255, 255, 255];

        const offset = i * 4;

        image.data[offset] = color[0];
        image.data[offset + 1] = color[1];
        image.data[offset + 2] = color[2];
        image.data[offset + 3] = 255;

        if (isSelected) {
            image.data[offset] = Math.min(image.data[offset] + 30, 255);
            image.data[offset + 1] = Math.min(image.data[offset + 1] + 30, 255);
            image.data[offset + 2] = Math.min(image.data[offset + 2] + 30, 255);
        }
    }

    return image;
}