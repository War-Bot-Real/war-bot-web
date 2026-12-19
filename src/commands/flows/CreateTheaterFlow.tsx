import { useState } from "react";
import { createTheater } from "../../api";
import type { Selection } from "../../types/Selection";
import type { Territory } from "../../types/Tile";

function getSelectedTerritories(selection: Selection): Territory[] {
    const tiles = selection?.type === "tile"
        ? [selection.tile]
        : selection?.type === "tiles"
            ? selection.tiles
            : [];
    return tiles.filter((tile): tile is Territory => tile.type === "territory");
}

function CreateTheaterFlow({ selection }: { selection: Selection }) {
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");
    const territories = getSelectedTerritories(selection);

    const handleCreate = async () => {
        if (loading) return;

        const theaterName = name.trim();
        setSuccess("");
        setError("");

        if (!theaterName) {
            setError("Enter a theater name.");
            return;
        }

        if (territories.length === 0) {
            setError("Select at least one territory.");
            return;
        }

        setLoading(true);

        try {
            const response = await createTheater(
                theaterName,
                territories.map((territory) => territory.name),
            );

            if (
                typeof response === "object" &&
                response !== null &&
                "success" in response &&
                response.success === false
            ) {
                setError(
                    "detail" in response && typeof response.detail === "string"
                        ? response.detail
                        : "Failed to create theater.",
                );
                return;
            }

            setSuccess(
                `Successfully created ${theaterName} with ${territories.length} ${
                    territories.length === 1 ? "territory" : "territories"
                }.`,
            );
            setName("");
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : "Failed to create theater.",
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="command-panel">
            <p className="command-description">
                Select any number of territories on the map, then enter a name
                for the theater.
            </p>

            <div className="command-form">
                <label>
                    Theater name
                    <input
                        type="text"
                        value={name}
                        onChange={(event) => {
                            setName(event.target.value);
                            setSuccess("");
                            setError("");
                        }}
                        disabled={loading}
                        placeholder="e.g. Western Front"
                        maxLength={100}
                    />
                </label>

                <div>
                    <h3 className="command-section-title">
                        Selected territories ({territories.length})
                    </h3>
                    {territories.length === 0 ? (
                        <p className="command-empty">
                            No territories selected. Use Ctrl-click to select
                            multiple territories.
                        </p>
                    ) : (
                        <div className="command-list">
                            {territories.map((territory) => (
                                <div className="command-row" key={territory.name}>
                                    <span>{territory.name}</span>
                                    <span>{territory.nation}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    className="action-button"
                    onClick={handleCreate}
                    disabled={loading || !name.trim() || territories.length === 0}
                >
                    {loading ? "Creating..." : "Create Theater"}
                </button>
            </div>

            {success && <p className="command-feedback command-feedback--success">{success}</p>}
            {error && <p className="command-feedback command-feedback--error">{error}</p>}
        </div>
    );
}

export default CreateTheaterFlow;
