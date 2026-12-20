
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

import "./GamePage.css";
import { supabase } from "../../lib/supabase";
import Navbar from "../../components/NavBar/NavBar";
import EventPopup from "../../components/EventPopup/EventPopup";
import Desktop from "./Layouts/Desktop";
import { useMapData } from "../../map/useMapData";

import type { Selection } from "../../types/Selection";
import type { MapMode } from "../../components/MapModeBar/MapModeBar";
import type { Nation } from "../../types/Nation";
import type { Message } from "../../types/Messages";
import type { Player } from "../../types/Player";
import type { NotificationPopup } from "../../types/NotificationPopup";
import type { ResourceType, Tile } from "../../types/Tile";
import type { TerritoryClickModifiers } from "../../map/selection";
import { getSelectionAfterTileClick } from "../../map/selection";
import selectLayout, { LayoutConstants, type Layout } from "./Layouts/selectLayout";
import MobilePortrait from "./Layouts/MobilePortrait";
import MobileLandscape from "./Layouts/MobileLandscape";

interface GamePageProps {
    onAccount: () => void;
    onAdmin: () => void;
    nation: Nation | null;
    messages: Message[];
    user: Player | null;
}

function GamePage({ onAccount, onAdmin, nation, messages, user }: GamePageProps) {
    const layoutStyle = {
        "--navbar-height": `${LayoutConstants.navbarHeight}px`,
        "--entity-search-height": `${LayoutConstants.entitySearchHeight}px`,
        "--map-mode-bar-height": `${LayoutConstants.mapModeBarHeight}px`,
    } as CSSProperties;

    const [selection, setSelection] = useState<Selection>(null);
    const [activeCommand, setActiveCommand] = useState<string | null>(null);
    const [notifPopup, setNotifPopup] = useState<NotificationPopup>(null);
    const [events, setEvents] = useState<Message[]>([]);
    const [mapMode, setMapMode] = useState<MapMode>("political");
    const [layout, setLayout] = useState<Layout>();
    const [resourceFilter, setResourceFilter] = useState<ResourceType | null>(null);
    const [buildingFilter, setBuildingFilter] = useState<string | null>(null);
    const [zoomResetKey, setZoomResetKey] = useState(0);

    const resetZoom = () => {
        setZoomResetKey((current) => current + 1);
    };

    const { territories, nations, seas, gameTime, mapChanged, updateMap } = useMapData();

    const handleTileClick = (
        tile: Tile,
        modifiers: TerritoryClickModifiers,
        nationSelectMode: boolean,
        multiSelectMode: boolean,
    ) => {
        const effectiveModifiers: TerritoryClickModifiers = {
            ctrlKey: modifiers.ctrlKey || multiSelectMode,
            shiftKey: modifiers.shiftKey || nationSelectMode,
        };

        setSelection((current) =>
            getSelectionAfterTileClick(
                current,
                tile,
                territories,
                nations,
                effectiveModifiers,
            ),
        );
    };

    const eventSounds = useRef({
        default: new Audio("/event_default.mp3"),
        war: new Audio("/event_war.mp3")
    });

    function getEventMusic(type: string) {
        if (type === "war") return eventSounds.current.war;
        return eventSounds.current.default;
    }

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                if (events.length > 0) {
                    setEvents(current => current.slice(1));
                } else if (notifPopup !== null) {
                    setNotifPopup(null);
                } else if (selection !== null) {
                    setSelection(null);
                } else if (activeCommand !== null) {
                    setActiveCommand(null);
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selection, activeCommand, notifPopup, events]);

    useEffect(() => {
        function updateLayout() {
            setLayout(selectLayout(window.innerWidth, window.innerHeight));
        }

        updateLayout();
        window.addEventListener("resize", updateLayout);
        return () => window.removeEventListener("resize", updateLayout);
    }, []);

    useEffect(() => {
        if (!nation) return;

        const channel = supabase
            .channel(`${nation.name}:events`, { config: { private: true } })
            .on("broadcast", { event: "notification" }, payload => {
                getEventMusic(payload.payload.type).play();
                setEvents(current => [payload.payload, ...current]);
            })
            .on("broadcast", { event: "message" }, payload => {
                getEventMusic(payload.payload.type).play();
                setEvents(current => [payload.payload, ...current]);
            })
            .subscribe((status, err) => {
                console.log(`Realtime ${nation.name}:events:`, status);
                if (err) console.error("Realtime error details:", err);
            });

        return () => {
            supabase.removeChannel(channel);
        };
    }, [nation]);

    const changeMapMode = (mode: MapMode) => {
        setMapMode(mode);

        if (mode !== "resources") {
            setResourceFilter(null);
        }
        if (mode !== "buildings") {
            setBuildingFilter(null);
        }
    };

    const [nationSelectMode, setNationSelectMode] = useState(false);
    const [multiSelectMode, setMultiSelectMode] = useState(false);

    const layoutProps = {
        selection,
        setSelection,
        handleTileClick,
        activeCommand,
        setActiveCommand,
        notifPopup,
        setNotifPopup,
        nation,
        messages,
        territories,
        nations,
        seas,
        gameTime,
        mapChanged,
        updateMap,
        mapMode,
        setMapMode: changeMapMode,
        resourceFilter,
        setResourceFilter,
        buildingFilter,
        setBuildingFilter,
        nationSelectMode,
        setNationSelectMode,
        multiSelectMode,
        setMultiSelectMode,
        zoomResetKey,
        resetZoom
    };

    return (
        <div className={`game-page ${layout}`} style={layoutStyle}>
            <Navbar onAccount={onAccount} onAdmin={onAdmin} user={user}/>

            <EventPopup events={events} setEvents={setEvents} />

            <main className="game">
                {layout === "desktop" && <Desktop {...layoutProps} />}
                {layout === "mobile-portrait" && <MobilePortrait {...layoutProps} />}
                {layout === "mobile-landscape" && <MobileLandscape {...layoutProps} />}
            </main>
        </div>
    );
}

export default GamePage;