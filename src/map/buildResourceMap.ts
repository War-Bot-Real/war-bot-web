
import type { Selection } from "../types/Selection";
import type { TilePixelLookup, ResourceType } from "../types/Tile";

const resourceColors: Record<ResourceType, [number, number, number]> = {
    Oil: [218, 145, 35],
    Coal: [75, 75, 75],
    Iron: [170, 65, 45],
};

export function buildResourceMap(
    lookup: TilePixelLookup,
    selection: Selection,
    resource: ResourceType
): ImageData {
    const { width, height, tileIds, tiles } = lookup;

    const imageData = new ImageData(width, height);

    const maxResource = Math.max(
        0,
        ...tiles
            .filter((tile) => tile.type === "territory")
            .map((territory) => territory.resources[resource])
    );

    const selectedTerritoryNames =
        selection?.type === "tiles"
            ? new Set(selection.tiles
                .filter((tile) => tile.type === "territory")
                .map((territory) => territory.name))
            : null;

    const [targetR, targetG, targetB] = resourceColors[resource];

    for (let i = 0; i < tileIds.length; i++) {
        const territoryIndex = tileIds[i];

        if (territoryIndex === -1) {
            continue;
        }

        const territory = tiles[territoryIndex];

        if (territory.type !== "territory") {
            continue;
        }
        const pixel = i * 4;

        let selected = true;

        if (selection?.type === "tile") {
            selected = selection.tile.type === "territory" &&
                territory.name === selection.tile.name;
        } else if (selectedTerritoryNames) {
            selected = selectedTerritoryNames.has(territory.name);
        } else if (selection?.type === "nation") {
            selected = territory.nation === selection.nation.name;
        }

        let r, g, b: number;

        if (!selected) {
            [r, g, b] = [255, 255, 255];
        } else {
            const amount = territory.resources[resource];
            const intensity = maxResource > 0 ? amount / maxResource : 0;

            const factor = 0.1 + intensity * 0.9;

            r = Math.round(245 + (targetR - 245) * factor);
            g = Math.round(245 + (targetG - 245) * factor);
            b = Math.round(245 + (targetB - 245) * factor);
        }

        imageData.data[pixel] = r;
        imageData.data[pixel + 1] = g;
        imageData.data[pixel + 2] = b;
        imageData.data[pixel + 3] = 255;
    }

    return imageData;
}