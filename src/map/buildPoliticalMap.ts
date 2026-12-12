import type { Nation } from "../types/Nation";
import type { Selection } from "../types/Selection";
import type { TilePixelLookup } from "../types/Tile";

export function buildPoliticalMap(lookup: TilePixelLookup, nations: Nation[], selection: Selection, gameTime: number): ImageData {
    const { width, height, tileIds, tiles } = lookup;

    const pixels = new Uint8ClampedArray(width * height * 4,);

    const nationsByName = new Map<string, Nation>();
    const selectedTerritoryNames =
        selection?.type === "tiles"
            ? new Set(selection.tiles
                .filter((tile) => tile.type === "territory")
                .map((territory) => territory.name))
            : null;

    for (const nation of nations) {
        nationsByName.set(nation.name, nation);
    }

    for (let i = 0; i < tileIds.length; i++) {
        const territoryIndex = tileIds[i];

        if (territoryIndex === -1) {
            pixels[i * 4 + 3] = 0;
            continue;
        }

        const territory = tiles[territoryIndex];

        if (territory.type !== "territory") {
            pixels[i * 4 + 3] = 0;
            continue;
        }

        const nation = nationsByName.get(territory.nation);

        if (!nation) {
            pixels[i * 4 + 3] = 0;
            continue;
        }

        /*
         * Decide whether this territory should be colored.
         */
        let selected = true;

        if (selection?.type === "tile") {
            selected = selection.tile.type === "territory" &&
                territory.name === selection.tile.name;
        } else if (selectedTerritoryNames) {
            selected = selectedTerritoryNames.has(territory.name);
        } else if (selection?.type === "nation") {
            selected = territory.nation === selection.nation.name;
        }

        if (selected) {
            const [r, g, b] = nation.color;
            let factor = 0;

            if (territory.integrated > gameTime) {
                factor = 0.4;
            }

            pixels[i * 4]     = Math.round(r + (255 - r) * factor);
            pixels[i * 4 + 1] = Math.round(g + (255 - g) * factor);
            pixels[i * 4 + 2] = Math.round(b + (255 - b) * factor);
            pixels[i * 4 + 3] = 255;
        } else {
            /*
             * White for unselected territories.
             */
            pixels[i * 4] = 255;
            pixels[i * 4 + 1] = 255;
            pixels[i * 4 + 2] = 255;
            pixels[i * 4 + 3] = 255;
        }
    }

    return new ImageData(pixels, width, height);
}