import { useEffect, useState } from "react";
import { getBorders, getNationBorders } from "../../api";
import type { Selection } from "../../types/Selection";
import type { TerritoryAsBorder } from "../../types/Tile";
import Flag from "../../components/Flag";

function BordersFlow({ selection }: { selection: Selection }) {
    const [borders, setBorders] = useState<TerritoryAsBorder[] | null>(null);
    const [name, setName] = useState<string | null>(null);

    useEffect(() => {
        setBorders(null);
        setName(null);

        if (selection === null) {
            return;
        }

        if (selection.type === "tiles") {
            return;
        }

        if (selection.type === "tile" && selection.tile.type !== "territory") {
            return;
        }

        const loadBorders = async () => {
            try {
                  let response: TerritoryAsBorder[];
                  if (selection.type === 'nation') {
                    setName(selection.nation.name);
                    response = await getNationBorders(selection.nation.name);
                  } else if (selection.type === "tile" && selection.tile.type === "territory") {
                    setName(selection.tile.name);
                    response = await getBorders(selection.tile.name);
                  } else {
                    return;
                  }
                  setBorders(response);
            } catch (error) {
                console.error("Failed to get borders:", error);
            }
        };

        loadBorders();
    }, [selection]);

    if (selection === null) {
        return (
            <div className="command-flow borders-flow">
                <p className="command-empty">
                    Select a territory or nation on the map to see its borders.
                </p>
            </div>
        );
    }

    if (selection.type === "tiles") {
        return (
            <div className="command-flow borders-flow">
                <p className="command-empty">
                    Borders can be viewed for one territory or nation at a
                    time. Select a single territory or nation.
                </p>
            </div>
        );
    }

    if (selection.type === "tile" && selection.tile.type !== "territory") {
        return (
            <div className="command-flow borders-flow">
                <p className="command-empty">
                    Select a territory or nation to view its borders.
                </p>
            </div>
        );
    }

    if (borders === null || name === null) {
        return <p>Loading...</p>;
    }

    return (
        <div className="command-flow borders-flow">
            <h2 className="command-title">Borders of {name}</h2>

            <div className="command-list">
                {borders.map((bordering) => (
                    <div className="command-row" key={bordering.Name}>
                        <div className="command-content">
                            {bordering.NationFlag && (
                                <Flag code={bordering.NationFlag} className="mini-flag" />
                            )}
                            <span>
                                <strong>{bordering.Name}</strong>, {bordering.Nation}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default BordersFlow;