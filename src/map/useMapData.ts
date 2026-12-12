
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { getTerritories, getNations, getGameTime, getSeas } from "../api";
import type { Sea, Territory } from "../types/Tile";
import type { Nation } from "../types/Nation";

export function useMapData() {
    const [territories, setTerritories] = useState<Territory[]>([]);
    const [nations, setNations] = useState<Nation[]>([]);
    const [seas, setSeas] = useState<Sea[]>([]);
    const [gameTime, setGameTime] = useState(0);
    const [mapChanged, setMapChanged] = useState(false);

    const loadEntities = useCallback(async () => {
        try {
            const [territories, nations, gameTime, seas] = await Promise.all([
                getTerritories(),
                getNations(),
                getGameTime(),
                getSeas()
                
            ]);
            setTerritories(territories.map((territory: Territory) => ({
                ...territory,
                type: "territory" as const,
            })));
            setSeas(seas.map((sea: Sea) => ({
                ...sea,
                type: "sea" as const,
            })));
            setNations(nations);
            setGameTime(gameTime);
        } catch (error) {
            console.error("Failed to load entities:", error);
        }
    }, []);

    useEffect(() => {
        loadEntities();
    }, [loadEntities]);

    useEffect(() => {
        const channel = supabase
            .channel("map-changes", { config: { private: true } })
            .on("postgres_changes", {
                event: "*",
                schema: "public",
                table: "map_changes"
            }, () => {
                setMapChanged(true);
            })
            .subscribe((status, err) => {
                console.log("Map changes:", status);
                if (err) console.error("Realtime error:", err);
            });

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    async function updateMap() {
        await loadEntities();
        setMapChanged(false);
    }

    return { territories, nations, seas, gameTime, mapChanged, updateMap };
}
