
import { useEffect, useState } from "react";

import './MobileLandscape.css'
import GameMap from "../../../components/GameMap/GameMap";
import EntitySearch from "../../../components/EntitySearch/EntitySearch";
import MapModeBar from "../../../components/MapModeBar/MapModeBar";
import MapUpdatePopup from "../../../components/GameMap/MapUpdatePopup";
import MapControls from "../../../components/GameMap/MapControls";

import OutputPanel from "../../../components/OutputPanel/OutputPanel";
import CommandPanel from "../../../components/CommandPanel/CommandPanel";
import NotificationBar from "../../../components/NotificationBar/NotificationBar";

import { commands } from "../../../commands/commands";
import { LayoutConstants, type LayoutProps } from "./selectLayout";

function MobileLandscape({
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
    setMapMode,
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
}: LayoutProps) {
    const [mapDimensions, setMapDimensions] = useState({ width: 847, height: 672 });
    const [mapPanelWidth, setMapPanelWidth] = useState(600);

    useEffect(() => {
        const updateMapPanelWidth = () => {
            const mapHeight = window.innerHeight - LayoutConstants.navbarHeight - LayoutConstants.entitySearchHeight;
            const aspectRatio = mapDimensions.width / mapDimensions.height;
            setMapPanelWidth(mapHeight * aspectRatio);
        };

        updateMapPanelWidth();
        window.addEventListener("resize", updateMapPanelWidth);
        return () => window.removeEventListener("resize", updateMapPanelWidth);
    }, [mapDimensions]);

    const commandName = commands.find(
        command => command.id === activeCommand
    )?.name ?? "";

    return (
        <>
            <section className="map-section">
                <EntitySearch
                    territories={territories}
                    nations={nations}
                    setSelection={setSelection}
                />

                <div className="map-container">
                    {mapChanged && <MapUpdatePopup onUpdate={updateMap} />}
                    <div className="map" style={{ width: `${mapPanelWidth}px` }}>
                        <MapControls
                            nationSelectMode={nationSelectMode}
                            setNationSelectMode={setNationSelectMode}
                            multiSelectMode={multiSelectMode}
                            setMultiSelectMode={setMultiSelectMode}
                            onReload={updateMap}
                            onDeselectAll={() => setSelection(null)}
                            onResetZoom={resetZoom}
                        />

                        <GameMap
                            territories={territories}
                            nations={nations}
                            seas={seas}
                            selection={selection}
                            nationSelectMode={nationSelectMode}
                            multiSelectMode={multiSelectMode}
                            tileClicked={handleTileClick}
                            onMapDimensions={(width, height) =>
                                setMapDimensions({ width, height })
                            }
                            mapMode={mapMode}
                            gameTime={gameTime}
                            resourceFilter={resourceFilter}
                            buildingFilter={buildingFilter}
                            zoomResetKey={zoomResetKey}
                        />
                    </div>
                </div>

                <MapModeBar
                    mapMode={mapMode}
                    setMapMode={setMapMode}
                    resourceFilter={resourceFilter}
                    setResourceFilter={setResourceFilter}
                    buildingFilter={buildingFilter}
                    setBuildingFilter={setBuildingFilter}
                />
            </section>

            <section className="game-section">
                <div className="output-header">
                  <h2>{commandName}</h2>

                  {activeCommand !== null && (
                      <button
                          className="close-command"
                          onClick={() => setActiveCommand(null)}
                          aria-label="Exit command"
                          title="Exit command"
                      >
                          ×
                      </button>
                  )}

                  <NotificationBar
                      nation={nation}
                      messages={messages}
                      popup={notifPopup}
                      setPopup={setNotifPopup}
                  />
              </div>

                <OutputPanel
                    selection={selection}
                    activeCommand={activeCommand}
                    nation={nation}
                    nations={nations}
                />

                <CommandPanel
                    selection={selection}
                    nation={nation}
                    setActiveCommand={setActiveCommand}
                />
            </section>
        </>
    );
}

export default MobileLandscape;
