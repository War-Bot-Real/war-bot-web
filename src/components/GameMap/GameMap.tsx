import { playUiSound } from "../../sounds";
import { useEffect, useRef, useState } from "react";
import { Application, Assets, Sprite, Texture, Graphics } from "pixi.js";

import "./GameMap.css";
import { getMapUrl, getMapData, getSeaMapUrl } from "../../api";
import { buildTileLookup } from "../../map/buildTileLookup";
import { buildPoliticalMap } from "../../map/buildPoliticalMap";
import { buildTerrainMap } from "../../map/buildTerrainMap";
import { buildResourceMap } from "../../map/buildResourceMap";
import { buildBuildingMap } from "../../map/buildBuildingMap";
import type { TilePixelLookup, Tile, Territory, ResourceType, Sea } from "../../types/Tile";
import type { Nation } from "../../types/Nation";
import type { Selection } from "../../types/Selection";
import type { MapMode } from "../MapModeBar/MapModeBar";
import type { MapData } from "../../types/MapData";
import type { TerritoryClickModifiers } from "../../map/selection";
import { buildSeaMap } from "../../map/buildSeaMap";

interface GameMapProps {
    territories: Territory[];
    nations: Nation[];
    seas: Sea[];
    selection: Selection;
    nationSelectMode: boolean;
    multiSelectMode: boolean;
    tileClicked: (
        tile: Tile,
        modifiers: TerritoryClickModifiers,
        nationSelectMode: boolean,
        multiSelectMode: boolean
    ) => void;
    onMapDimensions: (width: number, height: number) => void;
    mapMode: MapMode;
    gameTime: number;
    resourceFilter?: ResourceType | null;
    buildingFilter?: string | null;
}

function buildMapModeImage(
    lookup: TilePixelLookup,
    nations: Nation[],
    selection: Selection,
    mapData: MapData,
    mapMode: MapMode,
    gameTime: number,
    resourceFilter: ResourceType | null,
    buildingFilter: string | null
): ImageData {
    if (mapMode === "terrain") {
        return buildTerrainMap(lookup, mapData, selection);
    }

    if (mapMode === "resources") {
        if (resourceFilter) {
            return buildResourceMap(lookup, selection, resourceFilter);
        }

        return new ImageData(lookup.width, lookup.height);
    }

    if (mapMode === "buildings") {
        return buildBuildingMap(lookup, nations, selection, buildingFilter);
    }

    if (mapMode === "sea") {
        return buildSeaMap(lookup, nations, selection, gameTime);
    }

    return buildPoliticalMap(lookup, nations, selection, gameTime);
}

function GameMap({
    territories,
    nations,
    seas,
    selection,
    tileClicked,
    nationSelectMode,
    multiSelectMode,
    onMapDimensions,
    mapMode,
    gameTime,
    resourceFilter = null,
    buildingFilter = null
}: GameMapProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const lookupRef = useRef<TilePixelLookup | null>(null);
    const mapModeRef = useRef<Sprite | null>(null);
    const mapDataRef = useRef<MapData | null>(null);

    const nationSelectModeRef = useRef(nationSelectMode);
    const multiSelectModeRef = useRef(multiSelectMode);
    const tileClickedRef = useRef(tileClicked);
    const currentMapModeRef = useRef(mapMode);

    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

    const baseMapRef = useRef<Sprite | null>(null);

    const baseMapTexturesRef = useRef<{
        regular: Texture;
        sea: Texture;
    } | null>(null);

    useEffect(() => {
        nationSelectModeRef.current = nationSelectMode;
        multiSelectModeRef.current = multiSelectMode;
        tileClickedRef.current = tileClicked;
        currentMapModeRef.current = mapMode;
    }, [nationSelectMode, multiSelectMode, tileClicked, mapMode]);

    useEffect(() => {
        let app: Application | null = null;
        let resizeObserver: ResizeObserver | null = null;
        let cancelled = false;
        let readyFrame: number | null = null;
        let mapIsReady = false;

        const initialize = async () => {
            const container = containerRef.current;

            if (!container || territories.length === 0 || nations.length === 0) {
                return;
            }

            const pixiApp = new Application();

            setStatus("loading");

            try {
                await pixiApp.init({
                    resizeTo: container,
                    background: "white",
                    resolution: Math.min(window.devicePixelRatio || 1, 2),
                    autoDensity: true
                });

                if (cancelled) {
                    pixiApp.destroy(true);
                    return;
                }

                app = pixiApp;
                app.renderer.background.color = '#F5F5F5'
                container.appendChild(pixiApp.canvas);
                pixiApp.canvas.style.visibility = "hidden";

                const [mapUrl, mapData, seaMapUrl] = await Promise.all([getMapUrl(), getMapData(), getSeaMapUrl()]);
                mapDataRef.current = mapData;

                if (cancelled) return;

                const [texture, seaTexture] = await Promise.all([Assets.load(mapUrl), Assets.load(seaMapUrl)]);

                texture.source.scaleMode = "nearest";
                seaTexture.source.scaleMode = "nearest";

                baseMapTexturesRef.current = {
                    regular: texture,
                    sea: seaTexture,
                };

                if (cancelled) return;

                const map = new Sprite(texture);
                baseMapRef.current = map;

                pixiApp.stage.addChild(map);

                /*
                 * Create a temporary canvas so we can
                 * inspect the original PNG's pixels.
                 */
                const image = new Image();

                image.crossOrigin = "anonymous";
                image.src = seaMapUrl;

                await image.decode();

                if (cancelled) return;

                const canvas = document.createElement("canvas");

                canvas.width = image.naturalWidth;
                canvas.height = image.naturalHeight;

                const context = canvas.getContext("2d");

                if (!context) {
                    throw new Error(
                        "Could not create 2D canvas context",
                    );
                }

                context.drawImage(image, 0, 0);

                const imageData = context.getImageData(0, 0, canvas.width, canvas.height);

                /*
                 * Build the pixel → tile lookup.
                 */
                const lookup = buildTileLookup(imageData, territories, seas);
                onMapDimensions(lookup.width, lookup.height);

                lookupRef.current = lookup;

                console.log(`Tile lookup built: ${canvas.width} × ${canvas.height}`);

                /*
                 * Build the map mode images.
                 */
                const mapModeImage = buildMapModeImage(
                    lookup,
                    nations,
                    selection,
                    mapData,
                    currentMapModeRef.current,
                    gameTime,
                    resourceFilter,
                    null,
                );

                if (cancelled) return;

                const mapModeCanvas = document.createElement("canvas");

                mapModeCanvas.width = lookup.width;
                mapModeCanvas.height = lookup.height;

                const mapModeContext = mapModeCanvas.getContext("2d");

                if (!mapModeContext) {
                    throw new Error("Could not create map mode canvas");
                }

                mapModeContext.putImageData(mapModeImage, 0, 0);

                const mapModeTexture = Texture.from(mapModeCanvas);

                mapModeTexture.source.scaleMode = "nearest";

                if (cancelled) return;

                const mapModeSprite = new Sprite(mapModeTexture);

                mapModeRef.current = mapModeSprite;

                pixiApp.stage.addChild(mapModeSprite);

                const borders = new Graphics();
                const { width, height, tileIds } = lookup;

                for (let y = 0; y < height; y++) {
                    for (let x = 0; x < width; x++) {
                        const index = y * width + x;
                        const id = tileIds[index];

                        if (id === -1) continue;
                        const isTerritory = lookup.tiles[id].type === "territory";

                        if (x < width - 1) {
                            const rightId = tileIds[index + 1];
                            const rightIsTerritory = rightId !== -1 &&
                                lookup.tiles[rightId].type === "territory";

                            if (rightId !== id && (isTerritory || rightIsTerritory)) {
                                borders.moveTo(x + 1, y);
                                borders.lineTo(x + 1, y + 1);
                            }
                        }

                        if (y < height - 1) {
                            const bottomId = tileIds[index + width];
                            const bottomIsTerritory = bottomId !== -1 &&
                                lookup.tiles[bottomId].type === "territory";

                            if (bottomId !== id && (isTerritory || bottomIsTerritory)) {
                                borders.moveTo(x, y + 1);
                                borders.lineTo(x + 1, y + 1);
                            }
                        }
                    }
                }

                borders.stroke({ color: 0x000000, pixelLine: true });
                pixiApp.stage.addChild(borders);

                /*
                 * Resize both map layers so that the
                 * entire map fits inside the container
                 * while preserving its aspect ratio.
                 */
                const resizeMap = () => {
                    const containerWidth = container.clientWidth;

                    const containerHeight = container.clientHeight;

                    if (containerWidth <= 0 || containerHeight <= 0) {
                        return;
                    }

                    const scaleX = containerWidth / lookup.width;

                    const scaleY = containerHeight / lookup.height;

                    const scale = Math.min(scaleX, scaleY);

                    const mapWidth =
                        lookup.width * scale;

                    const mapHeight =
                        lookup.height * scale;

                    const x =
                        (containerWidth - mapWidth) / 2;

                    const y =
                        (containerHeight - mapHeight) / 2;

                    map.scale.set(scale);
                    map.position.set(x, y);

                    mapModeSprite.scale.set(scale);
                    mapModeSprite.position.set(x, y);

                    borders.scale.set(scale);
                    borders.position.set(x, y);

                    if (!mapIsReady && readyFrame === null) {
                        readyFrame = requestAnimationFrame(() => {
                            readyFrame = null;
                            if (!cancelled) {
                                mapIsReady = true;
                                pixiApp.canvas.style.visibility = "visible";
                                setStatus("ready");
                            }
                        });
                    }
                };

                /*
                 * Resize immediately.
                 */
                resizeMap();

                /*
                 * Resize whenever the map container
                 * changes size.
                 */
                resizeObserver = new ResizeObserver(
                    resizeMap,
                );

                resizeObserver.observe(container);

                /*
                 * Handle clicks on the original map.
                 */
                map.eventMode = "static";
                map.cursor = "pointer";

                map.on("pointerdown", (event) => {
                    const lookup =
                        lookupRef.current;

                    if (!lookup) return;

                    /*
                     * getLocalPosition(map) converts the
                     * displayed/scaled coordinates back
                     * into the original map's coordinate
                     * system.
                     */
                    const position =
                        event.getLocalPosition(map);

                    const x = Math.floor(position.x);
                    const y = Math.floor(position.y);

                    if (
                        x < 0 ||
                        x >= lookup.width ||
                        y < 0 ||
                        y >= lookup.height
                    ) {
                        return;
                    }

                    const index =
                        y * lookup.width + x;

                    const territoryIndex =
                        lookup.tileIds[index];

                    if (territoryIndex === -1) {
                        return;
                    }

                    const tile = lookup.tiles[territoryIndex];

                    if (tile.type === "sea" && currentMapModeRef.current !== "sea") {
                        return;
                    }

                    tileClickedRef.current(
                        tile,
                        {
                            ctrlKey: event.ctrlKey,
                            shiftKey: event.shiftKey,
                        },
                        nationSelectModeRef.current,
                        multiSelectModeRef.current
                    );
                    playUiSound("/click_territory.wav");
                });

            } catch (error) {
                console.error(
                    "Failed to load map:",
                    error,
                );
                if (!cancelled) {
                    setStatus("error");
                }
            }
        };

        initialize();

        return () => {
            cancelled = true;
            if (readyFrame !== null) {
                cancelAnimationFrame(readyFrame);
            }

            if (resizeObserver) {
                resizeObserver.disconnect();
                resizeObserver = null;
            }

            if (app) {
                app.destroy(true);
                app = null;
            }
        };
    }, [territories, nations]);

    useEffect(() => {
        let cancelled = false;
        const lookup = lookupRef.current;
        const mapModeSprite = mapModeRef.current;
        const mapData = mapDataRef.current;

        if (status !== "ready" || !lookup || !mapModeSprite || !mapData || nations.length === 0) {
            return () => {
                cancelled = true;
            };
        }

        const updateMapMode = () => {
            const image = buildMapModeImage(
                lookup,
                nations,
                selection,
                mapData,
                mapMode,
                gameTime,
                resourceFilter,
                buildingFilter,
            );

            if (cancelled) return;

            const canvas = document.createElement("canvas");
            canvas.width = lookup.width;
            canvas.height = lookup.height;

            const context = canvas.getContext("2d");
            if (!context) {
                return;
            }
            context.putImageData(image, 0, 0);

            const texture = Texture.from(canvas);
            texture.source.scaleMode = "nearest";

            const oldTexture = mapModeSprite.texture;

            mapModeSprite.texture = texture;

            oldTexture.destroy(true);
        };

        void updateMapMode();

        return () => {
            cancelled = true;
        };
    }, [selection, mapMode, status, nations, gameTime, resourceFilter, buildingFilter]);

    useEffect(() => {
        const map = baseMapRef.current;
        const textures = baseMapTexturesRef.current;

        if (!map || !textures) return;

        map.texture = mapMode === "sea"
            ? textures.sea
            : textures.regular;
    }, [mapMode, status]);

    return (
        <div
            ref={containerRef}
            className="game-map"
            style={{
                width: "100%",
                height: "100%",
            }}
        >
            {status === "loading" && (
                <div className="game-map-loading" role="status" aria-label="Loading map">
                    <img src="/spinning_globe.gif" alt="Loading Map..." width="100px"/>
                </div>
            )}
            {status === "error" && (
                <div className="game-map-error" role="alert">
                    Unable to load the map. Try reloading the page.
                </div>
            )}
        </div>
    );
}

export default GameMap;