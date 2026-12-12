import type { Tile } from "./Tile";
import type { Nation } from "./Nation";

export type Selection =
    | { type: "tile"; tile: Tile }
    | { type: "tiles"; tiles: Tile[] }
    | { type: "nation"; nation: Nation }
    | null;