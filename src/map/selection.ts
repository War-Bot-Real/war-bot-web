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

function toggleNationTerritories(
    selection: Selection,
    nationTerritories: Territory[],
): Selection {
    if (nationTerritories.length === 0) return selection;

    const selectedTiles = getSelectedTiles(selection);
    const selectedNames = new Set(
        selectedTiles.map(tileKey),
    );
    const nationNames = new Set(nationTerritories.map(tileKey));
    const nationAlreadySelected = nationTerritories.every((territory) =>
        selectedNames.has(tileKey(territory)),
    );

    if (nationAlreadySelected) {
        return normalizeTileSelection(
            selectedTiles.filter(
                (tile) => tile.type !== "territory" || !nationNames.has(tileKey(tile)),
            ),
        );
    }

    const mergedTerritories = new Map(
        [...selectedTiles, ...nationTerritories].map((tile) => [
            tileKey(tile),
            tile,
        ]),
    );

    return normalizeTileSelection([...mergedTerritories.values()]);
}

export function getSelectionAfterTileClick(
    selection: Selection,
    clickedTile: Tile,
    territories: Territory[],
    nations: Nation[],
    modifiers: TerritoryClickModifiers,
    nationSelectMode: boolean,
): Selection {
    const nation = clickedTile.type === "territory"
        ? nations.find((item) => item.name === clickedTile.nation)
        : undefined;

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
        if (nationSelectMode && clickedTile.type === "territory") {
            const nationTerritories = territories.filter(
                (territory) => territory.nation === clickedTile.nation,
            );
            return toggleNationTerritories(selection, nationTerritories);
        }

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

    if (nationSelectMode) {
        if (clickedTile.type !== "territory") {
            return { type: "tile", tile: clickedTile };
        }
        if (!nation) return selection;
        return selection?.type === "nation" &&
            selection.nation.name === nation.name
            ? null
            : { type: "nation", nation };
    }

    return { type: "tile", tile: clickedTile };
}
