import type { LucideIcon } from "lucide-react";

import "./MapControls.css";

interface MapControlButtonProps {
    icon: LucideIcon;
    label: string;
    active?: boolean;
    disabled?: boolean;
    onClick: () => void;
}

function MapControlButton({
    icon: Icon,
    label,
    active = false,
    disabled = false,
    onClick,
}: MapControlButtonProps) {
    return (
        <button
            type="button"
            className={`map-control-button ${active ? "active" : ""}`}
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            aria-pressed={active}
            title={label}
        >
            <Icon size={20} strokeWidth={2} />
        </button>
    );
}

export default MapControlButton;