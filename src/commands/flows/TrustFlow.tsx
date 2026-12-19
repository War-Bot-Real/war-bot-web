import { useEffect, useState } from "react";

import { trust } from "../../api";
import type { Nation } from "../../types/Nation";

interface TrustFlowProps {
    nation: Nation | null;
}

function TrustFlow({ nation }: TrustFlowProps) {
    const [nationName, setNationName] = useState(nation?.name ?? "");
    const [succeeded, setSucceeded] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setNationName(nation?.name ?? "");
        setSucceeded(false);
        setError(null);
    }, [nation]);

    const handleTrust = async () => {
        if (!nationName) return;

        setLoading(true);
        setSucceeded(false);
        setError(null);

        try {
            await trust(nationName);
            setSucceeded(true);
        } catch (error) {
            setError(error instanceof Error ? error.message : "Failed to trust nation.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="command-panel">
            <p className="command-description">
                By trusting a nation, you allow them to move troops through you and use your railroads. This is a unilateral diplomatic action, meaning they do not need to agree.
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
                    onClick={handleTrust}
                    disabled={loading || !nationName}
                >
                    {loading ? "Trusting..." : "Trust Nation"}
                </button>
            </div>

            {succeeded && (
                <p className="command-feedback command-feedback--success">
                    You are now trusting {nationName}.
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

export default TrustFlow;
