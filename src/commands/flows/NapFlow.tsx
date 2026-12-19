import { useState } from "react";

import { nap } from "../../api";
import type { Nation } from "../../types/Nation";

interface NapFlowProps {
    nation: Nation | null;
}

function NapFlow({ nation }: NapFlowProps) {
    const [nationName, setNationName] = useState(nation?.name ?? "");
    const [accepted, setAccepted] = useState<boolean | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleNap = async () => {
        if (!nationName) return;

        setLoading(true);
        setError(null);

        try {
            const response = await nap(nationName);
            setAccepted(response.result.accepted);
        } catch (error) {
            setError(error instanceof Error ? error.message : "Failed to send pact request.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="command-panel">
            <p className="command-description">
                Propose a non-aggression pact. Both nations must agree, and a pact prevents you from attacking each other.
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
                    onClick={handleNap}
                    disabled={loading || !nationName}
                >
                    {loading ? "Sending..." : "Propose Non-Aggression Pact"}
                </button>
            </div>

            {accepted !== null && (
                <p className="command-feedback command-feedback--success">
                    {accepted
                        ? `You have agreed to a permanent non-aggression pact with ${nationName}.`
                        : `Sent a non-aggression pact request to ${nationName}.`}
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

export default NapFlow;
