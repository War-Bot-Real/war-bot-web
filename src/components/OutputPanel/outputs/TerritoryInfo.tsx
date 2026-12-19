import { useEffect, useState } from "react";
import type { MapData } from "../../../types/MapData";
import type { Building, Territory } from "../../../types/Tile";
import { getGameTime, getMapData, getNation } from "../../../api";
import { formatTime } from "../../../utils";

interface TerritoryFlowProps {
    territory: Territory;
}

function TerritoryFlow({territory}: TerritoryFlowProps) {
    const [gameTime, setGameTime] = useState(0);
    const [mapData, setMapData] = useState<MapData>();
    const [buildingNames, setBuildingNames] = useState(() =>
        territory.buildings.map(building => building.Name)
    );
    const [buildingError, setBuildingError] = useState("");

    useEffect(() => {
      async function fetchProps() {
        const [time, mapData] = await Promise.all([getGameTime(), getMapData()]);
        setGameTime(time);
        setMapData(mapData);
      }

      fetchProps();
    }, [territory]);

    useEffect(() => {
        let cancelled = false;

        async function fetchBuildingNames() {
            try {
                const names = await Promise.all(
                    territory.buildings.map(async (building: Building) => {
                        if (building.Name !== "Statue" || !building.BuiltBy) {
                            return building.Name;
                        }
                        return (await getNation(building.BuiltBy)).demonym;
                    })
                );

                if (!cancelled) {
                    setBuildingNames(names);
                    setBuildingError("");
                }
            } catch (cause) {
                console.error("Failed to load building names:", cause);
                if (!cancelled) {
                    setBuildingNames(territory.buildings.map(building => building.Name));
                    setBuildingError("Could not load the names for some buildings.");
                }
            }
        }

        void fetchBuildingNames();

        return () => {
            cancelled = true;
        };
    }, [territory.buildings]);

    return (
        <>
            <h2>{territory.name}</h2>

            <p>
                <strong>Nation:</strong>{" "}
                {territory.nation}
            </p>

            <p>
                <strong>Population:</strong>{" "}
                {territory.population.toLocaleString()}
            </p>

            <p>
                <strong>Area:</strong>{" "}
                {territory.area.toLocaleString()}
            </p>

            <p>
                <strong>Terrain:</strong>{" "}
                {mapData ? mapData.Terrains[territory.terrain - 1].Name : "Loading Terrain..."}
            </p>

            <p>
                <strong>Buildings:</strong>{" "}
                {buildingNames.length ? buildingNames.join(", ") : "None"}
            </p>
            {buildingError && <p className="command-feedback command-feedback--error">{buildingError}</p>}

            <p>
                <strong>Coal:</strong>{" "}
                {territory.resources['Coal']}
            </p>

            <p>
                <strong>Oil:</strong>{" "}
                {territory.resources['Oil']}
            </p>

            <p>
                <strong>Devastation:</strong>{" "}
                {territory.devastation}
            </p>

            {gameTime === 0 ? <p><strong>Integration:</strong> Loading...</p> : territory.integrated <= gameTime ? <strong>Territory Fully Integrated!</strong> : <p>Territory Integrated in <strong>{formatTime(territory.integrated - gameTime)}</strong></p>}
        </>
    );
}

export default TerritoryFlow;