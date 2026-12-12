import { useEffect, useState } from "react";
import type { ResourceType } from "../../types/Tile";
import type { Shop } from "../../types/Shop";
import { getShop } from "../../api";
import "./MapModeBar.css";

type MapMode =
    | "political"
    | "sea"
    | "terrain"
    | "resources"
    | "buildings";

interface MapModeBarProps {
    mapMode: MapMode;
    setMapMode: (mode: MapMode) => void;
    resourceFilter: ResourceType | null;
    setResourceFilter: (resource: ResourceType | null) => void;
    buildingFilter: string | null;
    setBuildingFilter: (building: string | null) => void;
}

function MapModeBar({
    mapMode,
    setMapMode,
    resourceFilter,
    setResourceFilter,
    buildingFilter,
    setBuildingFilter
}: MapModeBarProps) {
    const [showResourceOptions, setShowResourceOptions] = useState(false);
    const [showBuildingOptions, setShowBuildingOptions] = useState(false);

    const [buildings, setBuildings] = useState<string[]>([]);
    const [buildingsLoading, setBuildingsLoading] = useState(true);
    const [buildingsError, setBuildingsError] = useState(false);

    useEffect(() => {
        getShop()
            .then((shop: Shop) => {
                setBuildings(Object.keys(shop.Buildings));
                setBuildingsLoading(false);
            })
            .catch(() => {
                setBuildingsError(true);
                setBuildingsLoading(false);
            });
    }, []);

    const modes: { id: MapMode; label: string }[] = [
        { id: "political", label: "Political" },
        { id: "sea", label: "Sea" },
        { id: "terrain", label: "Terrain" },
        { id: "resources", label: "Resources" },
        { id: "buildings", label: "Buildings" }
    ];

    const handleModeClick = (mode: MapMode) => {
        if (mode === "resources") {
            setShowResourceOptions(current => !current);
            setShowBuildingOptions(false);
        } else if (mode === "buildings") {
            setShowBuildingOptions(current => !current);
            setShowResourceOptions(false);
        } else {
            setShowResourceOptions(false);
            setShowBuildingOptions(false);
        }

        setMapMode(mode);
    };

    return (
        <div className="map-mode-bar">
            {modes.map((mode) => (
                <div className="map-mode-option" key={mode.id}>
                    {mode.id === "resources" && showResourceOptions && (
                        <div className="popup">
                            {(["Oil", "Coal", "Iron"] as ResourceType[]).map(resource => (
                                <button
                                    key={resource}
                                    className={resourceFilter === resource ? "active" : ""}
                                    onClick={() => setResourceFilter(resource)}
                                >
                                    {resource}
                                </button>
                            ))}
                        </div>
                    )}

                    {mode.id === "buildings" && showBuildingOptions && (
                        <div className="popup">
                            {buildingsLoading ? (
                                <span>Loading...</span>
                            ) : buildingsError ? (
                                <span>Unable to load buildings.</span>
                            ) : (
                                buildings.map(building => (
                                    <button
                                        key={building}
                                        className={buildingFilter === building ? "active" : ""}
                                        onClick={() => setBuildingFilter(
                                            buildingFilter === building ? null : building
                                        )}
                                    >
                                        {building}
                                    </button>
                                ))
                            )}
                        </div>
                    )}

                    <button
                        className={mapMode === mode.id ? "active" : ""}
                        onClick={() => handleModeClick(mode.id)}
                    >
                        {mode.label}
                    </button>
                </div>
            ))}
        </div>
    );
}

export default MapModeBar;
export type { MapMode };
