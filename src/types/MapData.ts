export interface Terrain {
    Name: string;
    Color: [number, number, number];
}

export interface SeaData {
    Color: [number, number, number];
    Border: [number, number, number];
}

export interface MapData {
    Terrains: Terrain[];
    pxToKm: number;
    Seas: SeaData;
}