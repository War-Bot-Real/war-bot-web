import { playUiSound } from "../../sounds";
import { useEffect, useRef, useState } from "react";
import { Application, Assets, Container as PixiContainer, Sprite, Texture, Graphics } from "pixi.js";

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
    zoomResetKey: number;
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
    buildingFilter = null,
    zoomResetKey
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

    const mapViewportRef = useRef<PixiContainer | null>(null);
    const fitScaleRef = useRef(1);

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
        let cleanupInteraction: (() => void) | null = null;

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

                const mapViewport = new PixiContainer();
                mapViewportRef.current = mapViewport;
                pixiApp.stage.addChild(mapViewport);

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

                mapViewport.addChild(map);

                /*
                 * Create a temporary canvas so we can
                 * inspect the original PNG's pixels.
                 */
                const image = new Image();

                image.crossOrigin = "anonymous";
                image.src = seaMapUrl;

                await image.decode();

                if (cancelled) return;

                const imageCanvas = document.createElement("canvas");

                imageCanvas.width = image.naturalWidth;
                imageCanvas.height = image.naturalHeight;

                const context = imageCanvas.getContext("2d");

                if (!context) {
                    throw new Error(
                        "Could not create 2D canvas context",
                    );
                }

                context.drawImage(image, 0, 0);

                const imageData = context.getImageData(0, 0, imageCanvas.width, imageCanvas.height);

                /*
                 * Build the pixel → tile lookup.
                 */
                const lookup = buildTileLookup(imageData, territories, seas);
                onMapDimensions(lookup.width, lookup.height);

                lookupRef.current = lookup;

                console.log(`Tile lookup built: ${imageCanvas.width} × ${imageCanvas.height}`);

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

                mapViewport.addChild(mapModeSprite);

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
                mapViewport.addChild(borders);

                const clampPosition = (
                    position: number,
                    mapSize: number,
                    containerSize: number,
                ) => {
                    if (mapSize <= containerSize) {
                        return (containerSize - mapSize) / 2;
                    }

                    return Math.max(containerSize - mapSize, Math.min(0, position));
                };

                const clampViewport = () => {
                    const scale = mapViewport.scale.x;

                    mapViewport.position.set(
                        clampPosition(
                            mapViewport.position.x,
                            lookup.width * scale,
                            container.clientWidth,
                        ),
                        clampPosition(
                            mapViewport.position.y,
                            lookup.height * scale,
                            container.clientHeight,
                        ),
                    );
                };

                const minScale = () => fitScaleRef.current;
                const maxScale = () => fitScaleRef.current * 4;

                let hasInitialFit = false;

                const resizeMap = () => {
                    const containerWidth = container.clientWidth;
                    const containerHeight = container.clientHeight;

                    if (containerWidth <= 0 || containerHeight <= 0) return;

                    const previousZoom = hasInitialFit
                        ? mapViewport.scale.x / fitScaleRef.current
                        : 1;

                    const fitScale = Math.min(
                        containerWidth / lookup.width,
                        containerHeight / lookup.height,
                    );

                    fitScaleRef.current = fitScale;
                    hasInitialFit = true;

                    const scale = fitScale * Math.max(1, Math.min(4, previousZoom));

                    mapViewport.scale.set(scale);
                    clampViewport();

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

                // Fit the map initially and whenever its container changes size.
                resizeMap();
                resizeObserver = new ResizeObserver(resizeMap);
                resizeObserver.observe(container);

                const canvas = pixiApp.canvas;
                canvas.style.touchAction = "none";
                canvas.style.cursor = "grab";

                const getPointerPosition = (event: PointerEvent | WheelEvent) => {
                    const rect = canvas.getBoundingClientRect();

                    return {
                        x: event.clientX - rect.left,
                        y: event.clientY - rect.top,
                    };
                };

                // Zoom around a point while keeping that point stationary.
                const zoomAt = (x: number, y: number, factor: number) => {
                    const oldScale = mapViewport.scale.x;
                    const newScale = Math.max(
                        minScale(),
                        Math.min(maxScale(), oldScale * factor),
                    );

                    if (newScale === oldScale) return;

                    const worldX = (x - mapViewport.position.x) / oldScale;
                    const worldY = (y - mapViewport.position.y) / oldScale;

                    mapViewport.scale.set(newScale);
                    mapViewport.position.set(
                        x - worldX * newScale,
                        y - worldY * newScale,
                    );

                    clampViewport();
                };

                const selectTileAt = (
                    x: number,
                    y: number,
                    modifiers: TerritoryClickModifiers,
                ) => {
                    const scale = mapViewport.scale.x;
                    const mapX = Math.floor((x - mapViewport.position.x) / scale);
                    const mapY = Math.floor((y - mapViewport.position.y) / scale);

                    if (
                        mapX < 0 ||
                        mapX >= lookup.width ||
                        mapY < 0 ||
                        mapY >= lookup.height
                    ) {
                        return;
                    }

                    const index = mapY * lookup.width + mapX;
                    const tileIndex = lookup.tileIds[index];

                    if (tileIndex === -1) return;

                    const tile = lookup.tiles[tileIndex];

                    if (tile.type === "sea" && currentMapModeRef.current !== "sea") {
                        return;
                    }

                    tileClickedRef.current(
                        tile,
                        modifiers,
                        nationSelectModeRef.current,
                        multiSelectModeRef.current,
                    );
                    playUiSound("/click_territory.wav");
                };

                type ActivePointer = {
                    x: number;
                    y: number;
                    startX: number;
                    startY: number;
                    pointerType: string;
                    moved: boolean;
                };

                const activePointers = new Map<number, ActivePointer>();
                let suppressClick = false;

                let mouseDrag: {
                    pointerId: number;
                    startX: number;
                    startY: number;
                    startViewportX: number;
                    startViewportY: number;
                    moved: boolean;
                } | null = null;

                let pinchState: {
                    distance: number;
                    midpointX: number;
                    midpointY: number;
                } | null = null;

                const getPinchData = () => {
                    const pointers = Array.from(activePointers.values()).slice(0, 2);

                    if (pointers.length !== 2) return null;

                    const [first, second] = pointers;

                    return {
                        distance: Math.hypot(
                            second.x - first.x,
                            second.y - first.y,
                        ),
                        midpointX: (first.x + second.x) / 2,
                        midpointY: (first.y + second.y) / 2,
                    };
                };

                const handleWheel = (event: WheelEvent) => {
                    event.preventDefault();
                    const position = getPointerPosition(event);
                    zoomAt(position.x, position.y, Math.exp(-event.deltaY * 0.001));
                };

                const handlePointerDown = (event: PointerEvent) => {
                    if (event.pointerType === "mouse" && event.button !== 0) return;

                    const position = getPointerPosition(event);

                    activePointers.set(event.pointerId, {
                        ...position,
                        startX: position.x,
                        startY: position.y,
                        pointerType: event.pointerType,
                        moved: false,
                    });

                    canvas.setPointerCapture(event.pointerId);

                    if (event.pointerType === "mouse") {
                        mouseDrag = {
                            pointerId: event.pointerId,
                            startX: position.x,
                            startY: position.y,
                            startViewportX: mapViewport.position.x,
                            startViewportY: mapViewport.position.y,
                            moved: false,
                        };
                    }

                    if (event.pointerType === "touch" && activePointers.size >= 2) {
                        // A multi-touch gesture must never select a tile.
                        suppressClick = true;
                        mouseDrag = null;
                        pinchState = getPinchData();
                    }

                    canvas.style.cursor = "grabbing";
                };

                const handlePointerMove = (event: PointerEvent) => {
                    const pointer = activePointers.get(event.pointerId);
                    if (!pointer) return;

                    const position = getPointerPosition(event);
                    const moved = Math.hypot(
                        position.x - pointer.startX,
                        position.y - pointer.startY,
                    ) > 4;

                    activePointers.set(event.pointerId, {
                        ...pointer,
                        ...position,
                        moved: pointer.moved || moved,
                    });

                    // Two-finger pinch zoom and pan.
                    if (event.pointerType === "touch" && activePointers.size >= 2) {
                        const pinch = getPinchData();

                        if (
                            !pinch ||
                            !pinchState ||
                            pinch.distance <= 0 ||
                            pinchState.distance <= 0
                        ) {
                            return;
                        }

                        const oldScale = mapViewport.scale.x;
                        const newScale = Math.max(
                            minScale(),
                            Math.min(
                                maxScale(),
                                oldScale * (pinch.distance / pinchState.distance),
                            ),
                        );

                        const worldX =
                            (pinchState.midpointX - mapViewport.position.x) / oldScale;
                        const worldY =
                            (pinchState.midpointY - mapViewport.position.y) / oldScale;

                        mapViewport.scale.set(newScale);
                        mapViewport.position.set(
                            pinch.midpointX - worldX * newScale,
                            pinch.midpointY - worldY * newScale,
                        );

                        clampViewport();
                        pinchState = pinch;
                        return;
                    }

                    // Mouse dragging.
                    if (
                        event.pointerType === "mouse" &&
                        mouseDrag &&
                        mouseDrag.pointerId === event.pointerId
                    ) {
                        const dx = position.x - mouseDrag.startX;
                        const dy = position.y - mouseDrag.startY;

                        if (Math.hypot(dx, dy) > 4) {
                            mouseDrag.moved = true;
                        }

                        if (mouseDrag.moved) {
                            mapViewport.position.set(
                                mouseDrag.startViewportX + dx,
                                mouseDrag.startViewportY + dy,
                            );
                            clampViewport();
                        }
                    }
                };

                const finishPointer = (event: PointerEvent, allowClick: boolean) => {
                    const pointer = activePointers.get(event.pointerId);
                    if (!pointer) return;

                    const position = getPointerPosition(event);
                    const isClick =
                        allowClick &&
                        activePointers.size === 1 &&
                        !suppressClick &&
                        !pointer.moved &&
                        (pointer.pointerType === "touch" ||
                            (pointer.pointerType === "mouse" &&
                                mouseDrag?.pointerId === event.pointerId &&
                                !mouseDrag.moved));

                    if (isClick) {
                        selectTileAt(position.x, position.y, {
                            ctrlKey: event.ctrlKey,
                            shiftKey: event.shiftKey,
                        });
                    }

                    activePointers.delete(event.pointerId);

                    if (activePointers.size < 2) {
                        pinchState = null;
                    }

                    if (activePointers.size === 0) {
                        suppressClick = false;
                        mouseDrag = null;
                        canvas.style.cursor = "grab";
                    }
                };

                const handlePointerUp = (event: PointerEvent) => {
                    finishPointer(event, true);
                };

                const handlePointerCancel = (event: PointerEvent) => {
                    finishPointer(event, false);
                };

                canvas.addEventListener("wheel", handleWheel, { passive: false });
                canvas.addEventListener("pointerdown", handlePointerDown);
                canvas.addEventListener("pointermove", handlePointerMove);
                canvas.addEventListener("pointerup", handlePointerUp);
                canvas.addEventListener("pointercancel", handlePointerCancel);

                cleanupInteraction = () => {
                    canvas.removeEventListener("wheel", handleWheel);
                    canvas.removeEventListener("pointerdown", handlePointerDown);
                    canvas.removeEventListener("pointermove", handlePointerMove);
                    canvas.removeEventListener("pointerup", handlePointerUp);
                    canvas.removeEventListener("pointercancel", handlePointerCancel);
                };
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

            cleanupInteraction?.();
            cleanupInteraction = null;
            mapViewportRef.current = null;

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

    useEffect(() => {
        const viewport = mapViewportRef.current;
        const lookup = lookupRef.current;
        const container = containerRef.current;

        if (!viewport || !lookup || !container || status !== "ready") return;

        const scale = fitScaleRef.current;

        const mapWidth = lookup.width * scale;
        const mapHeight = lookup.height * scale;

        viewport.scale.set(scale);
        viewport.position.set(
            (container.clientWidth - mapWidth) / 2,
            (container.clientHeight - mapHeight) / 2,
        );
    }, [zoomResetKey, status]);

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