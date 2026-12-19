import { useEffect, useState } from "react";

import { ally } from "../../api";
import type { Nation } from "../../types/Nation";

interface AllyFlowProps {
    nation: Nation | null;
}

function AllyFlow({ nation }: AllyFlowProps) {
    const [nationName, setNationName] = useState(nation?.name ?? "");
    const [accepted, setAccepted] = useState<boolean | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setNationName(nation?.name ?? "");
        setAccepted(null);
        setError(null);
    }, [nation]);

    const handleAlly = async () => {
        if (!nationName) return;

        setLoading(true);
        setError(null);

        try {
            const response = await ally(nationName);
            setAccepted(response.result.accepted);
        } catch (error: any) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="command-panel">
            <div className="command-form">
                <label>
                    Nation
                    <input
                        type="text"
                        value={nation ? nation.name : nationName}
                        onChange={(event) =>
                            setNationName(event.target.value)
                        }
                        placeholder="Enter nation"
                        disabled={nation !== null}
                    />
                </label>

                <button
                    className="action-button"
                    onClick={handleAlly}
                    disabled={loading}
                >
                    {loading ? "Sending..." : "Ally"}
                </button>
            </div>

            {accepted !== null && nation !== null && (
                <p className="command-feedback command-feedback--success">
                    {accepted
                        ? `You have accepted ${nation.name}'s offer of an alliance. Good luck to you both, and may this alliance last.`
                        : `Sent an ally request to ${nation.name}`}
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

export default AllyFlow;