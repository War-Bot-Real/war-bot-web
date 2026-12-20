import { useState } from "react";

import {
    RotateCw,
    Flag as FlagIcon,
    CopyPlus,
    CircleX,
    Maximize,
} from "lucide-react";

import MapControlButton from "./MapControlButton";
import "./MapControls.css";

interface MapControlsProps {
    nationSelectMode: boolean;
    setNationSelectMode: (value: boolean) => void;
    multiSelectMode: boolean;
    setMultiSelectMode: (value: boolean) => void;

    onReload: () => void;
    onDeselectAll: () => void;
    onResetZoom: () => void;
}

function MapControls({
    nationSelectMode,
    setNationSelectMode,
    multiSelectMode,
    setMultiSelectMode,
    onReload,
    onDeselectAll,
    onResetZoom,
}: MapControlsProps) {
    const [isReloading, setIsReloading] = useState(false);

    const handleReload = async () => {
        if (isReloading) return;

        setIsReloading(true);

        try {
            await onReload();
        } finally {
            setIsReloading(false);
        }
    };

    return (
        <div className="map-controls">
            <MapControlButton
                icon={RotateCw}
                label="Reload"
                onClick={handleReload}
                disabled={isReloading}
            />

            <MapControlButton
                icon={FlagIcon}
                label="Select Nation"
                active={nationSelectMode}
                onClick={() => setNationSelectMode(!nationSelectMode)}
            />

            <MapControlButton
                icon={CopyPlus}
                label="Multi-select"
                active={multiSelectMode}
                onClick={() => setMultiSelectMode(!multiSelectMode)}
            />

            <MapControlButton
                icon={CircleX}
                label="Deselect all"
                onClick={onDeselectAll}
            />

            <MapControlButton
                icon={Maximize}
                label="Reset zoom"
                onClick={onResetZoom}
            />
        </div>
    );
}

export default MapControls;