import type { Territory } from "./Tile";
import type { Nation } from "./Nation";

export type Selection =
    | { type: "territory"; territory: Territory }
    | { type: "territories"; territories: Territory[] }
    | { type: "nation"; nation: Nation }
    | null;