import { useEffect, useState } from "react";

import { cede } from "../../api";
import type { Nation } from "../../types/Nation";
import type { Territory } from "../../types/Tile";

interface CedeFlowProps {
    territory: Territory | null;
    nation: Nation | null;
}

function CedeFlow({ territory, nation }: CedeFlowProps) {
    const [territoryName, setTerritoryName] = useState(
        territory?.name ?? ""
    );
    const [nationName, setNationName] = useState(nation?.name ?? "");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        if (territory) {
            setTerritoryName(territory.name);
        }
        if (nation) {
            setNationName(nation.name);
        }
        setLoading(false);
        setSuccess("");
        setError("");
    }, [territory, nation]);

    const handleCede = async () => {
        const selectedTerritory = territory?.name ?? territoryName.trim();
        const selectedNation = nation?.name ?? nationName.trim();

        if (!selectedTerritory) {
            setSuccess("");
            setError("Please select or enter a territory.");
            return;
        }

        if (!selectedNation) {
            setSuccess("");
            setError("Please select or enter a nation.");
            return;
        }

        setLoading(true);
        setSuccess("");
        setError("");

        try {
            await cede(selectedTerritory, selectedNation);
            setSuccess(
                `Successfully ceded ${selectedTerritory} to ${selectedNation}.`
            );
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : "Failed to cede territory."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="command-panel">
            <p className="command-description">
                Transfer ownership of a territory to another nation.
            </p>

            <div className="command-form">
                <label>
                    Territory
                    <input
                        type="text"
                        value={territory?.name ?? territoryName}
                        onChange={(event) => {
                            setTerritoryName(event.target.value);
                            setSuccess("");
                            setError("");
                        }}
                        disabled={territory !== null || loading}
                        placeholder="Select or enter a territory"
                    />
                </label>

                <label>
                    Recipient Nation
                    <input
                        type="text"
                        value={nation?.name ?? nationName}
                        onChange={(event) => {
                            setNationName(event.target.value);
                            setSuccess("");
                            setError("");
                        }}
                        disabled={nation !== null || loading}
                        placeholder="Select or enter a nation"
                    />
                </label>

                <button
                    type="button"
                    className="action-button"
                    onClick={handleCede}
                    disabled={loading}
                >
                    {loading ? "Ceding..." : "Cede"}
                </button>
            </div>

            {success && (
                <p className="command-feedback command-feedback--success">{success}</p>
            )}
            {error && (
                <p className="command-feedback command-feedback--error">{error}</p>
            )}
        </div>
    );
}

export default CedeFlow;
