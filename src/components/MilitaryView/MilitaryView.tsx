import { useEffect, useState } from "react";
import { getForces } from "../../api";
import type { Unit } from "../../types/Unit";
import "./MilitaryView.css";

interface MilitaryViewProps {
    selectedUnits: string[];
    setSelectedUnits: (units: string[]) => void;
    canSelectMultiple: boolean;
    territory?: string | null;
    resetKey?: number;
    onOpenChange?: (open: boolean) => void;
    initialDomain?: MilitaryBranch;
    lockBranch?: boolean;
}

interface Military {
    forces?: Unit[];
    ground?: Unit[];
    naval?: Unit[];
    air?: Unit[];
}

type MilitaryBranch = keyof Military;

function MilitaryView({
    selectedUnits,
    setSelectedUnits,
    canSelectMultiple,
    territory = null,
    resetKey = 0,
    onOpenChange,
    initialDomain = "forces",
    lockBranch = false
}: MilitaryViewProps) {
    const [open, setOpenState] = useState(false);
    const [military, setMilitary] = useState<Military>({});
    const [domain, setDomain] = useState<MilitaryBranch>(initialDomain);
    const [location, setLocation] = useState("All");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    function setOpen(value: boolean) {
        setOpenState(value);
        onOpenChange?.(value);
    }

    useEffect(() => {
        if (!open) return;

        const loadForces = async () => {
            if (military[domain]) return;

            setLoading(true);
            setError("");

            try {
                let response;

                if (domain === "forces") {
                    response = await getForces();
                } else {
                    response = await getForces(domain);
                }

                const result = response.result;

                const territoryUnits = Object.values(result.territories).flat();
                const abroadUnits = Object.values(result.abroad).flat();
                const carrierUnits = Object.values(result.carriers).flat();

                setMilitary(current => ({
                    ...current,
                    [domain]: [
                        ...territoryUnits,
                        ...abroadUnits,
                        ...carrierUnits,
                    ] as Unit[],
                }));
            } catch (error) {
                setError(
                    error instanceof Error
                        ? error.message
                        : "Failed to load military."
                );
            } finally {
                setLoading(false);
            }
        };

        loadForces();
    }, [open, domain]);

    useEffect(() => {
        if (resetKey === 0) return;

        setOpen(false);
        setMilitary({});
        setLocation("All");
        setDomain(initialDomain);
    }, [resetKey, initialDomain]);

    const units = military[domain] ?? [];

    const locations = [
        "All",
        ...Array.from(new Set(units.map(unit => unit.location))),
        ...(territory ? [territory] : [])
    ];

    const selectedTerritory = territory ?? location;

    const groupedUnits = units.reduce<Record<string, Unit[]>>(
        (groups, unit) => {
            if (selectedTerritory !== "All" && unit.location !== selectedTerritory) {
              return groups;
            }

            (groups[unit.location] ??= []).push(unit);
            return groups;
        },
        {}
    );

    const toggleUnit = (unitName: string) => {
        if (selectedUnits.includes(unitName)) {
            setSelectedUnits(
                selectedUnits.filter(unit => unit !== unitName)
            );
        } else if (canSelectMultiple) {
            setSelectedUnits([...selectedUnits, unitName]);
        } else {
            setSelectedUnits([unitName]);
        }
    };

    return (
        <div className={`military-view${open ? " military-view-open" : ""}`}>
            <button
                className="action-button selector-trigger"
                onClick={() => setOpen(!open)}
            >
                {open ? "Hide Military" : "Select from Military"}
            </button>

            {open && (
                <div className="military-popup">
                    <div className="military-header">
                        <h3>Military</h3>

                        <button
                            className="military-close"
                            onClick={() => setOpen(false)}
                        >
                            ×
                        </button>
                    </div>

                    <div className="military-filters">
                        <label>
                            Branch
                            <select
                                value={domain}
                                onChange={(event) => {
                                    const value =
                                        event.target.value as MilitaryBranch;

                                    setDomain(value);
                                    setLocation("All");
                                }}
                                disabled={lockBranch}
                            >
                                <option value="forces">All</option>
                                <option value="ground">Army</option>
                                <option value="naval">Navy</option>
                                <option value="air">Air Force</option>
                            </select>
                        </label>

                        <label>
                            Territory
                            <select
                                value={selectedTerritory}
                                onChange={(event) =>
                                    setLocation(event.target.value)
                                }
                                disabled={territory !== null}
                            >
                                {locations.map(locationName => (
                                    <option
                                        key={locationName}
                                        value={locationName}
                                    >
                                        {locationName}
                                    </option>
                                ))}
                            </select>
                        </label>

                        {canSelectMultiple && (
                            <button
                                className="action-button mini"
                                onClick={() => setSelectedUnits([])}
                                disabled={selectedUnits.length === 0}
                            >
                                Deselect All
                            </button>
                        )}
                    </div>

                    <div className="military-content">
                        {loading && (
                            <p>Loading military...</p>
                        )}

                        {error && (
                            <p className="command-feedback command-feedback--error">{error}</p>
                        )}

                        {!loading && !error && (
                            <div>
                                {Object.keys(groupedUnits).length === 0 ? (
                                    <p>No units found.</p>
                                ) : (
                                    Object.entries(groupedUnits).map(
                                        ([locationName, locationUnits]) => (
                                            <div
                                                className="military-location"
                                                key={locationName}
                                            >
                                                <h4>{locationName}</h4>
                                                <div className="military-units">
                                                    {locationUnits.map(unit => {
                                                        const selected = selectedUnits.includes(unit.name);

                                                        return (
                                                            <div
                                                                className={`military-unit ${selected ? "selected" : ""}`}
                                                                key={unit.name}
                                                                onClick={() => toggleUnit(unit.name)}
                                                            >
                                                                <div>
                                                                    <strong>
                                                                        {unit.name}
                                                                    </strong>

                                                                    <span>
                                                                        {unit.type}{" "}
                                                                        —{" "}
                                                                        {unit.quantity.toLocaleString()}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )
                                    )
                                )}
                            </div>
                        )}
                    </div>

                    <div className="military-footer">
                        {selectedUnits.length} selected
                    </div>
                </div>
            )}
        </div>
    );
}

export default MilitaryView;