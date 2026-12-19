import { useEffect, useRef, useState } from "react";

import { declareWar } from "../../api";
import type { Nation } from "../../types/Nation";

interface DeclareWarFlowProps {
    nation: Nation | null;
}

function DeclareWarFlow({ nation }: DeclareWarFlowProps) {
    const [nationName, setNationName] = useState(nation?.name ?? "");
    const [result, setResult] = useState<{
        target: string;
        cost: number;
        napBroken: boolean;
    } | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const sound = useRef(new Audio("declare_war.mp3"));

    useEffect(() => {
        setNationName(nation?.name ?? "");
        setResult(null);
        setError(null);
    }, [nation]);

    const handleDeclareWar = async () => {
        if (!nationName) return;

        setLoading(true);
        setError(null);

        try {
            const response = await declareWar(nationName);

            setResult({
                target: response.result.target,
                cost: response.result.cost,
                napBroken: response.result.nap_broken,
            });

            sound.current.play();
        } catch (error: any) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="command-panel">
            <p className="command-description">
                Declare war on another nation.
            </p>

            <div className="command-form">
                <label>
                    Target Nation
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
                    onClick={handleDeclareWar}
                    disabled={loading}
                >
                    {loading ? "Declaring War..." : "Declare War"}
                </button>
            </div>

            {result !== null && (
                <p className="command-feedback command-feedback--success">
                    You have declared war on {result.target}. It cost{" "}
                    {result.cost.toLocaleString()} political power.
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

export default DeclareWarFlow;