import type { Nation } from "../types/Nation";
import type { Selection } from "../types/Selection";
import type { Tile, Territory } from "../types/Tile";

export interface TerritoryClickModifiers {
    ctrlKey: boolean;
    shiftKey: boolean;
}

function getSelectedTiles(selection: Selection): Tile[] {
    if (selection?.type === "tile") return [selection.tile];
    return selection?.type === "tiles" ? selection.tiles : [];
}

function normalizeTileSelection(tiles: Tile[]): Selection {
    if (tiles.length === 0) return null;
    if (tiles.length === 1) {
        return { type: "tile", tile: tiles[0] };
    }
    return { type: "tiles", tiles };
}

function tileKey(tile: Tile): string {
    return `${tile.type}:${tile.name}`;
}

export function getSelectionAfterTileClick(
    selection: Selection,
    clickedTile: Tile,
    territories: Territory[],
    nations: Nation[],
    modifiers: TerritoryClickModifiers
): Selection {
    const nation = clickedTile.type === "territory" ? nations.find((item) => item.name === clickedTile.nation) : undefined;

    if (modifiers.ctrlKey && modifiers.shiftKey) {
        const selectedTiles = getSelectedTiles(selection);
        const selectedNames = new Set(selectedTiles.map(tileKey));

        const additions = clickedTile.type === "territory"
            ? territories
                .filter((territory) => territory.nation === clickedTile.nation)
                .filter((territory) => !selectedNames.has(tileKey(territory)))
            : selectedNames.has(tileKey(clickedTile))
                ? []
                : [clickedTile];

        if (additions.length === 0) return selection;

        const mergedTiles = new Map(
            [...selectedTiles, ...additions].map((tile) => [
                tileKey(tile),
                tile,
            ]),
        );

        return normalizeTileSelection([...mergedTiles.values()]);
    }

    if (modifiers.shiftKey) {
        if (clickedTile.type === "territory") {
            return nation ? { type: "nation", nation } : selection;
        }
        return { type: "tile", tile: clickedTile };
    }

    if (modifiers.ctrlKey) {
        if (selection === null) {
            return { type: "tiles", tiles: [clickedTile] };
        }

        if (selection.type === "nation") {
            return { type: "tile", tile: clickedTile };
        }

        const selectedTiles = getSelectedTiles(selection);

        const isSelected = selectedTiles.some(
            (tile) => tileKey(tile) === tileKey(clickedTile),
        );

        if (isSelected) {
            return normalizeTileSelection(
                selectedTiles.filter(
                    (tile) => tileKey(tile) !== tileKey(clickedTile),
                ),
            );
        }

        return normalizeTileSelection([...selectedTiles, clickedTile]);
    }

    return { type: "tile", tile: clickedTile };
}