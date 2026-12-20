import type { MapMode } from "../../../components/MapModeBar/MapModeBar";
import type { Message } from "../../../types/Messages";
import type { Nation } from "../../../types/Nation";
import type { NotificationPopup } from "../../../types/NotificationPopup";
import type { ResourceType, Tile, Territory, Sea } from "../../../types/Tile";
import type { Selection } from "../../../types/Selection";
import type { TerritoryClickModifiers } from "../../../map/selection";

export type Layout = "desktop" | "mobile-landscape" | "mobile-portrait";

export interface LayoutProps {
    selection: Selection;
    setSelection: (selection: Selection) => void;
    handleTileClick: (
        tile: Tile,
        modifiers: TerritoryClickModifiers,
        nationSelectMode: boolean,
        multiSelectMode: boolean,
    ) => void;
    activeCommand: string | null;
    setActiveCommand: (command: string | null) => void;
    notifPopup: NotificationPopup;
    setNotifPopup: (popup: NotificationPopup) => void;
    nation: Nation | null;
    messages: Message[];
    territories: Territory[];
    nations: Nation[];
    seas: Sea[];
    gameTime: number;
    mapChanged: boolean;
    updateMap: () => Promise<void>;
    mapMode: MapMode;
    setMapMode: (mode: MapMode) => void;
    resourceFilter: ResourceType | null;
    setResourceFilter: (resource: ResourceType | null) => void;
    buildingFilter: string | null;
    setBuildingFilter: (building: string | null) => void;
    nationSelectMode: boolean;
    setNationSelectMode: (value: boolean) => void;
    multiSelectMode: boolean;
    setMultiSelectMode: (value: boolean) => void;
    zoomResetKey: number;
    resetZoom: () => void;
}

export const LayoutConstants = {
  navbarHeight: 60,
  entitySearchHeight: 50,
  mapModeBarHeight: 50,
} as const;

export default function selectLayout(viewportWidth: number, viewportHeight: number): Layout {
    if (viewportWidth > 800 || viewportHeight > 800) {
      return "desktop";
    }
    if (viewportWidth > viewportHeight) {
      return "mobile-landscape";
    }
    return "mobile-portrait";
}