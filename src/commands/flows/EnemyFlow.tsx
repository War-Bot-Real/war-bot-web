import { useEffect, useState } from "react";

import { makeEnemy } from "../../api";
import type { Nation } from "../../types/Nation";

interface EnemyFlowProps {
    nation: Nation | null;
}

function EnemyFlow({ nation }: EnemyFlowProps) {
    const [nationName, setNationName] = useState(nation?.name ?? "");
    const [succeeded, setSucceeded] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setNationName(nation?.name ?? "");
        setSucceeded(false);
        setError(null);
    }, [nation]);

    const handleMakeEnemy = async () => {
        if (!nationName) return;

        setLoading(true);
        setSucceeded(false);
        setError(null);

        try {
            await makeEnemy(nationName);
            setSucceeded(true);
        } catch (error) {
            setError(error instanceof Error ? error.message : "Failed to make nation an enemy.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="command-panel">
            <p className="command-description">
                Make a country your enemy, meaning if they enter your airspace you will shoot their aircraft down. (This is by default true for nations you're at war with).
            </p>

            <div className="command-form">
                <label>
                    Nation
                    <input
                        type="text"
                        value={nation ? nation.name : nationName}
                        onChange={(event) => setNationName(event.target.value)}
                        placeholder="Enter nation"
                        disabled={nation !== null}
                    />
                </label>

                <button
                    className="action-button"
                    onClick={handleMakeEnemy}
                    disabled={loading || !nationName}
                >
                    {loading ? "Setting Enemy..." : "Make Enemy"}
                </button>
            </div>

            {succeeded && (
                <p className="command-feedback command-feedback--success">
                    You have made {nationName} an enemy. Their aircraft will be shot down if they enter your airspace.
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

export default EnemyFlow;
