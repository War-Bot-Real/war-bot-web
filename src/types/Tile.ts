export interface Territory {
    type: "territory";
    name: string;
    nation: string;
    population: number;
    bordering: string[];
    buildings: Building[];
    location: string[][];
    coast: string[];
    integrated: number;
    area: number;
    terrain: number;
    resources: Record<ResourceType, number>;
    devastation: number;
    rails: number | null;
    game: unknown;
}

export type ResourceType = "Oil" | "Coal" | "Iron";

export interface Sea {
    type: "sea";
    name: string;
    location: string[][];
    bordering: string[];
}

export type Tile = Territory | Sea;

export interface TilePixelLookup {
    width: number;
    height: number;
    tileIds: Int32Array;
    tiles: Tile[];
}

export interface TerritoryAsBorder {
  Name: string  
  Nation: string;
  NationFlag?: string;
}

export interface Building {
  Name: string;
  BuiltBy?: string;
}