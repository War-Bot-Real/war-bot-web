
import { useEffect, useState } from "react";
import { build, getInventory, getShop } from "../../api";
import SearchDropdown from "../../components/SearchDropdown/SearchDropdown";
import type { Territory } from "../../types/Tile";

type InventoryItem = {
    name: string;
    quantity: number;
};

function BuildFlow({ territory }: { territory: Territory | null }) {
    const [terrInput, setTerrInput] = useState("");
    const [building, setBuilding] = useState("");

    const [availableBuildings, setAvailableBuildings] = useState<InventoryItem[]>([]);
    const [inventoryLoading, setInventoryLoading] = useState(true);
    const [inventoryError, setInventoryError] = useState("");

    const [loading, setLoading] = useState(false);

    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const loadBuildings = async () => {
        setInventoryLoading(true);
        setInventoryError("");

        try {
            const [inventoryData, shopData] = await Promise.all([
                getInventory(),
                getShop(),
            ]);

            const inventory = inventoryData.inventory as Record<string, number>;

            // Use Shop only to identify which inventory items are buildings.
            // The list itself comes from the player's inventory.
            const buildingNames = Object.keys(shopData.Buildings ?? {});

            const items: InventoryItem[] = Object.entries(inventory)
                .filter(([name, quantity]) => {
                    if (Number(quantity) <= 0) return false;

                    return buildingNames.some(
                        buildingName =>
                            buildingName.trim().toLowerCase() ===
                            name.trim().toLowerCase()
                    );
                })
                .map(([name, quantity]) => ({
                    name,
                    quantity: Number(quantity),
                }))
                .sort((a, b) => a.name.localeCompare(b.name));

            setAvailableBuildings(items);
        } catch (cause) {
            console.error("Failed to load building inventory:", cause);
            setInventoryError("Could not load your building inventory.");
            setAvailableBuildings([]);
        } finally {
            setInventoryLoading(false);
        }
    };

    useEffect(() => {
        void loadBuildings();
    }, []);

    const chooseBuilding = (name: string) => {
        setBuilding(name);
        setError("");
        setSuccess("");
    };

    const handleBuild = async () => {
        const territoryName = territory?.name ?? terrInput.trim();

        setError("");
        setSuccess("");
        if (!territoryName) {
            setError("Please select or enter a territory.");
            return;
        }

        const selectedBuilding = availableBuildings.find(
            item => item.name.toLowerCase() === building.trim().toLowerCase()
        );

        if (!selectedBuilding) {
            setError("Please select a building available in your inventory.");
            return;
        }

        if (loading) return;

        setLoading(true);

        try {
            const response = await build(
                territoryName,
                selectedBuilding.name
            );

            if (response["success"]) {
                setSuccess(
                    `Successfully built ${selectedBuilding.name} in ${territoryName}.`
                );

                // Refresh remaining inventory after construction.
                await loadBuildings();

                setBuilding("");
            } else {
                setError(
                    response["detail"] ?? "Failed to build."
                );
            }
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : "Failed to build."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="command-panel">
            <p className="command-description">
                Build a structure in a territory you own.
            </p>

            <div className="command-form">
                <label htmlFor="build-territory">
                    Territory
                </label>

                <input
                    id="build-territory"
                    type="text"
                    value={territory?.name ?? terrInput}
                    onChange={event => {
                        setTerrInput(event.target.value);
                        setError("");
                        setSuccess("");
                    }}
                    disabled={loading || territory !== null}
                    placeholder="Territory"
                />

                <label htmlFor="build-building">
                    Building
                </label>

                <SearchDropdown
                    id="build-building"
                    value={building}
                    options={availableBuildings.map(item => ({
                        value: item.name,
                        detail: `${item.quantity.toLocaleString()} available`,
                    }))}
                    onChange={value => {
                        setBuilding(value);
                        setError("");
                        setSuccess("");
                    }}
                    onSelect={chooseBuilding}
                    placeholder={
                        inventoryLoading
                            ? "Loading inventory..."
                            : "Select a building from inventory"
                    }
                    optionsLabel="Buildings in inventory"
                    emptyMessage="No buildings available in inventory."
                    noResultsMessage="No matching buildings in inventory."
                    disabled={loading}
                    loading={inventoryLoading}
                    loadingMessage="Loading inventory..."
                    errorMessage={inventoryError || undefined}
                />

                <button
                    type="button"
                    className="action-button"
                    onClick={handleBuild}
                    disabled={loading || inventoryLoading}
                >
                    {loading ? "Building..." : "Build"}
                </button>
            </div>

            {success && (
                <p className="command-feedback command-feedback--success">
                    {success}
                </p>
            )}

            {error && (
                <p className="command-feedback command-feedback--error">
                    {error}
                </p>
            )}
        </div>
    );
}

export default BuildFlow;
