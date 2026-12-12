export interface Territory {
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

export interface TerritoryPixelLookup {
    width: number;
    height: number;
    territoryIds: Int32Array;
    territories: Territory[];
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