
import { useState } from "react";
import type { ResourceType } from "../../types/Territory";
import "./MapModeBar.css";

type MapMode =
    | "political"
    | "terrain"
    | "resources"
    | "buildings"
    | "army"
    | "growth"
    | "sea";

interface MapModeBarProps {
    mapMode: MapMode;
    setMapMode: (mode: MapMode) => void;
    resourceFilter: ResourceType | null;
    setResourceFilter: (resource: ResourceType | null) => void;
}

function MapModeBar({
    mapMode,
    setMapMode,
    resourceFilter,
    setResourceFilter
}: MapModeBarProps) {
    const [showResourceOptions, setShowResourceOptions] = useState(false);

    const modes: { id: MapMode; label: string }[] = [
        { id: "political", label: "Political" },
        { id: "terrain", label: "Terrain" },
        { id: "resources", label: "Resources" },
        { id: "buildings", label: "Buildings" },
        { id: "army", label: "Army" },
        { id: "growth", label: "Growth" },
        { id: "sea", label: "Sea" },
    ];

    const handleModeClick = (mode: MapMode) => {
        if (mode === "resources") {
            setShowResourceOptions(current => !current);
        } else {
            setShowResourceOptions(false);
        }

        setMapMode(mode);
    };

    return (
        <div className="map-mode-bar">
            {modes.map((mode) => (
                <div className="map-mode-option" key={mode.id}>
                    {mode.id === "resources" && showResourceOptions && (
                        <div className="resource-mode-popup">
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