import { useEffect, useState } from "react";
import { deploy, getInventory, getShop } from "../../api";
import SearchDropdown from "../../components/SearchDropdown/SearchDropdown";
import type { Shop } from "../../types/Shop";
import type { Territory } from "../../types/Tile";

const resourceNames = new Set(["money", "iron", "steel", "coal", "oil", "power", "population"]);

function DeployFlow({ territory }: { territory: Territory | null }) {
    const [quan, setQuan] = useState(1);
    const [terrInput, setTerrInput] = useState("");
    const [unit, setUnit] = useState("");
    const [inventory, setInventory] = useState<Record<string, number>>({});
    const [availableUnits, setAvailableUnits] = useState<string[]>([]);
    const [inventoryLoading, setInventoryLoading] = useState(true);
    const [inventoryError, setInventoryError] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const loadUnits = async () => {
        setInventoryLoading(true);
        try {
            const [inventoryResult, shopResult] = await Promise.allSettled([getInventory(), getShop()]);
            if (inventoryResult.status !== "fulfilled") throw inventoryResult.reason;
            const items = inventoryResult.value.inventory as Record<string, number>;
            setInventory(items);
            const unitNames = new Set<string>();
            if (shopResult.status === "fulfilled") {
                const shop = shopResult.value as Shop;
                for (const [category, products] of Object.entries(shop)) {
                    if (category.toLowerCase().includes("unit")) {
                        Object.keys(products).forEach(name => unitNames.add(name.toLowerCase()));
                    }
                }
            }
            const ownedItems = Object.entries(items)
                .filter(([name, amount]) => Number(amount) > 0 && !resourceNames.has(name.toLowerCase()));
            const matchingShopUnits = ownedItems.filter(([name]) => unitNames.has(name.toLowerCase()));
            // The inventory may use unit abbreviations while the shop uses full names.
            const names = (matchingShopUnits.length ? matchingShopUnits : ownedItems)
                .map(([name]) => name)
                .sort((a, b) => a.localeCompare(b));
            setAvailableUnits(names);
            setInventoryError(false);
        } catch (cause) {
            console.error("Failed to load deployable inventory:", cause);
            setInventoryError(true);
            setAvailableUnits([]);
        } finally {
            setInventoryLoading(false);
        }
    };

    useEffect(() => { void loadUnits(); }, []);

    const territoryName = territory?.name ?? terrInput;


const displayUnitName = (entered: string): string => {
    const normalized = entered.trim();

    const aliases: Record<string, string> = {
        LI: "Light Infantry",
        LCAV: "Light Cavalry",
        HCAV: "Heavy Cavalry",
        MIL: "Militia",
        MI: "Motorized Infantry",
    };

    // Convert known abbreviations to their full names.
    const fullName = aliases[normalized.toUpperCase()];

    if (fullName) {
        return fullName;
    }

    // Match full unit names already in the inventory dropdown.
    const matchingUnit = availableUnits.find(
        name => name.toLowerCase() === normalized.toLowerCase()
    );

    if (matchingUnit) {
        return matchingUnit;
    }

    // Expand a partial name only when there is one unique match.
    const matches = availableUnits.filter(
        name => name.toLowerCase().startsWith(normalized.toLowerCase())
    );

    if (matches.length === 1) {
        return matches[0];
    }

    return normalized;
};

    const handleDeploy = async () => {
        if (!unit.trim() || !territoryName.trim() || !Number.isInteger(quan) || quan < 1) {
            setError("Choose a unit, territory and valid quantity first.");
            return;
        }
        setLoading(true);
        setSuccess(null);
        setError(null);
        try {
            const data = await deploy(territoryName, unit.trim(), quan);
            if (data["success"]) {
                setSuccess(`Successfully deployed ${quan} ${displayUnitName(unit)} in ${territoryName}`);
                void loadUnits();
            } else {
                setError(data["detail"] ?? "Failed to deploy");
            }
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Failed to deploy");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="command-panel">
            <p className="command-description">Deploy a unit in a territory you own.</p>
            <div className="command-form">
                <label htmlFor="deploy-unit">Unit Type</label>
                <SearchDropdown
                    id="deploy-unit"
                    value={unit}
                    options={availableUnits.map(name => ({
                        value: name,
                        detail: `${Number(inventory[name]).toLocaleString()} available`,
                    }))}
                    onChange={value => {
                        setUnit(value);
                        setError(null);
                        setSuccess(null);
                    }}
                    onSelect={value => {
                        setUnit(value);
                        setQuan(1);
                        setError(null);
                        setSuccess(null);
                    }}
                    disabled={loading}
                    loading={inventoryLoading}
                    loadingMessage="Loading inventory..."
                    errorMessage={inventoryError ? "Unable to load inventory. You can still type a unit name." : undefined}
                    placeholder={inventoryLoading ? "Loading available units..." : "Click or type to choose a unit"}
                    optionsLabel="Available units"
                    emptyMessage="No deployable units in inventory."
                    noResultsMessage="No matching units in inventory."
                />
                <label>
                    Territory
                    <input
                        type="text"
                        onChange={event => {
                            setTerrInput(event.target.value);
                            setError(null);
                            setSuccess(null);
                        }}
                        disabled={loading || territory !== null}
                        placeholder="Select Territory on Map..."
                        value={territoryName}
                    />
                </label>
                <label>
                    Quantity
                    <input
                        type="number"
                        min="1"
                        max={inventory[unit] > 0 ? inventory[unit] : undefined}
                        onChange={event => {
                            setQuan(Number(event.target.value) || 0);
                            setError(null);
                            setSuccess(null);
                        }}
                        disabled={loading}
                        placeholder="Quantity"
                        value={quan || ""}
                    />
                </label>
                <button className="action-button" onClick={handleDeploy} disabled={loading}>
                    {loading ? "Deploying..." : "Deploy"}
                </button>
            </div>
            {success && <p className="command-feedback command-feedback--success">{success}</p>}
            {error && <p className="command-feedback command-feedback--error">{error}</p>}
        </div>
    );
}

export default DeployFlow;