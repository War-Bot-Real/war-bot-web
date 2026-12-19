import { useEffect, useState } from "react";
import { deleteTheater, getTheaters } from "../../api";

interface Theater {
    name: string;
    seas: string[];
    territories: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
    return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function parseTheaters(data: unknown): Theater[] {
    if (!isRecord(data)) {
        throw new Error("Received an invalid theaters response.");
    }

    if (data.success === false) {
        throw new Error(
            typeof data.detail === "string"
                ? data.detail
                : "Failed to load theaters.",
        );
    }

    if (data.success !== true || !isRecord(data.result)) {
        throw new Error("Received an invalid theaters response.");
    }

    return Object.entries(data.result).map(([name, value]) => {
        if (
            !isRecord(value) ||
            !isStringArray(value.seas) ||
            !isStringArray(value.territories)
        ) {
            throw new Error(`Received invalid data for theater "${name}".`);
        }

        return { name, seas: value.seas, territories: value.territories };
    });
}

function TheatersFlow() {
    const [theaters, setTheaters] = useState<Theater[] | null>(null);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [deleteError, setDeleteError] = useState("");
    const [deletingTheater, setDeletingTheater] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        getTheaters()
            .then((data: unknown) => {
                if (!cancelled) setTheaters(parseTheaters(data));
            })
            .catch((cause: unknown) => {
                if (!cancelled) {
                    setError(
                        cause instanceof Error
                            ? cause.message
                            : "Failed to load theaters.",
                    );
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const handleDeleteTheater = async (name: string) => {
        if (deletingTheater !== null) return;

        setDeletingTheater(name);
        setDeleteError("");

        try {
            const response: unknown = await deleteTheater(name);

            if (
                !isRecord(response) ||
                response.success !== true ||
                !isRecord(response.result) ||
                response.result.deleted !== name
            ) {
                const detail =
                    isRecord(response) && typeof response.detail === "string"
                        ? response.detail
                        : "The theater was not deleted.";
                throw new Error(detail);
            }

            setTheaters((current) =>
                current?.filter((theater) => theater.name !== name) ?? current,
            );
        } catch (cause) {
            setDeleteError(
                cause instanceof Error
                    ? cause.message
                    : `Failed to delete theater "${name}".`,
            );
        } finally {
            setDeletingTheater(null);
        }
    };

    const visibleTheaters = theaters?.filter((theater) =>
        theater.name.toLowerCase().includes(search.trim().toLowerCase()),
    );

    return (
        <div className="command-panel">
            {deleteError && <p className="command-feedback command-feedback--error">{deleteError}</p>}
            {error ? (
                <p className="command-feedback command-feedback--error">{error}</p>
            ) : theaters === null ? (
                <p>Loading theaters...</p>
            ) : (
                <>
                    <div className="toolbar">
                        <strong>
                            {theaters.length}{" "}
                            {theaters.length === 1 ? "theater" : "theaters"}
                            &ensp;total
                        </strong>
                        <input
                            type="search"
                            aria-label="Search theaters"
                            placeholder="Search theaters..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>
                    {theaters.length === 0 ? (
                        <p className="command-empty">No theaters have been created.</p>
                    ) : visibleTheaters?.length === 0 ? (
                        <p className="command-empty">No matching theaters.</p>
                    ) : (
                        <div className="card-grid card-grid--wide">
                            {visibleTheaters?.map((theater) => (
                                <article className="card" key={theater.name}>
                                    <header className="card-header">
                                        <h3>{theater.name}</h3>
                                        <button
                                            type="button"
                                            className="icon-button"
                                            aria-label={`Delete ${theater.name} theater`}
                                            title={`Delete ${theater.name}`}
                                            disabled={deletingTheater !== null}
                                            onClick={() => void handleDeleteTheater(theater.name)}
                                        >
                                            <img src="/trash_can.png" alt="" />
                                        </button>
                                    </header>
                                    <div className="card-content-grid">
                                        <section className="card-content">
                                            <h4>Seas</h4>
                                            {theater.seas.length > 0 ? (
                                                <ul>
                                                    {theater.seas.map((sea) => (
                                                        <li key={sea}>{sea}</li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <p>None</p>
                                            )}
                                        </section>
                                        <section className="card-content">
                                            <h4>Territories</h4>
                                            {theater.territories.length > 0 ? (
                                                <ul>
                                                    {theater.territories.map((territory) => (
                                                        <li key={territory}>{territory}</li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <p>None</p>
                                            )}
                                        </section>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default TheatersFlow;
