import { playUiSound } from "../../sounds";
import { useState } from "react";

import SearchDropdown from "../SearchDropdown/SearchDropdown";
import "./EntitySearch.css";
import type { Selection } from "../../types/Selection";
import type { Territory } from "../../types/Tile";
import type { Nation } from "../../types/Nation";

interface EntitySearchProps {
    territories: Territory[];
    nations: Nation[];
    setSelection: (selection: Selection) => void;
}

type SearchResult =
    | {
          type: "territory";
          name: string;
          subtitle: string;
          territory: Territory;
      }
    | {
          type: "nation";
          name: string;
          subtitle: "NATION";
          nation: Nation;
      };

function searchEntities(
    query: string,
    territories: Territory[],
    nations: Nation[],
): SearchResult[] {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
        return [];
    }

    const results: SearchResult[] = [
        ...territories.map((territory) => ({
            type: "territory" as const,
            name: territory.name,
            subtitle: territory.nation,
            territory,
        })),

        ...nations.map((nation) => ({
            type: "nation" as const,
            name: nation.name,
            subtitle: "NATION" as const,
            nation,
        })),
    ];

    return results
        .filter((result) =>
            result.name
                .toLowerCase()
                .includes(normalizedQuery),
        )
        .sort((a, b) => {
            const aName = a.name.toLowerCase();
            const bName = b.name.toLowerCase();

            const aStarts =
                aName.startsWith(normalizedQuery);
            const bStarts =
                bName.startsWith(normalizedQuery);

            if (aStarts !== bStarts) {
                return aStarts ? -1 : 1;
            }

            return aName.localeCompare(bName);
        })
        .slice(0, 10);
}

function EntitySearch({
    territories,
    nations,
    setSelection,
}: EntitySearchProps) {
    const [query, setQuery] = useState("");

    const results = searchEntities(
        query,
        territories,
        nations,
    );

    const handleSelect = (result: SearchResult) => {
        playUiSound("/click_select.wav")
        if (result.type === "territory") {
            setSelection({
                type: "tile",
                tile: { ...result.territory, type: "territory" },
            });
        } else {
            setSelection({
                type: "nation",
                nation: result.nation,
            });
        }

        setQuery("");
    };

    return (
        <SearchDropdown
            id="entity-search"
            className="entity-search"
            value={query}
            options={results.map(result => ({
                value: `${result.type}:${result.name}`,
                label: result.name,
                detail: result.subtitle,
            }))}
            onChange={setQuery}
            onSelect={value => {
                const result = results.find(
                    item => `${item.type}:${item.name}` === value
                );
                if (result) handleSelect(result);
            }}
            onInputClick={() => playUiSound("/click_search.wav")}
            selectFirstOnEnter={false}
        />
    );
}

export default EntitySearch;