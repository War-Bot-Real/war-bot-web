import type { Tile } from "../../../types/Tile";

interface TerritoriesInfoProps {
    tiles: Tile[];
}

function TerritoriesInfo({ tiles }: TerritoriesInfoProps) {
    return (
        <>
            <h2>
                {tiles.length}{" "}
                {tiles.length === 1 ? "tile" : "tiles"}{" "}
                selected
            </h2>
            {tiles.map((tile) => (
                <p key={`${tile.type}:${tile.name}`}>
                    {tile.type === "territory"
                        ? `${tile.name}, ${tile.nation}`
                        : `${tile.name}, Sea`}
                </p>
            ))}
        </>
    );
}

export default TerritoriesInfo;