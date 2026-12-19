import { useEffect, useState } from "react";
import { getNationTerritories } from "../../api";
import type { Territory } from "../../types/Tile";

interface TerritoriesFlowProps { nation: string | null; }

function TerritoriesFlow({ nation }: TerritoriesFlowProps) {
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!nation) { setTerritories([]); return; }
    let cancelled = false;
    setLoading(true);
    setError("");
    getNationTerritories(nation).then(data => {
      if (!cancelled) setTerritories(data);
    }).catch((cause: unknown) => {
      if (!cancelled) setError(cause instanceof Error ? cause.message : "Failed to load territories.");
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [nation]);

  if (!nation) return <p>Select a nation to view its territories.</p>;
  if (loading) return <p>Loading territories...</p>;
  if (error) return <p className="command-feedback command-feedback--error">{error}</p>;

  const visible = territories.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));
  return <div className="command-panel">
    <div className="toolbar">
      <strong>{nation} — {territories.length} territories</strong>
      <input aria-label="Search territories" placeholder="Search territories..." value={search} onChange={e => setSearch(e.target.value)} />
    </div>
    {visible.length === 0 ? <p className="command-empty">No matching territories.</p> :
      <div className="card-grid">
        {visible.map(territory => <article className="card card--compact" key={territory.name}>
          <h3 className="card-title">{territory.name}</h3>
          <div className="card-row"><span>Population</span><strong className="card-row-value">{territory.population.toLocaleString()}</strong></div>
          <div className="card-row"><span>Coastal</span><strong className="card-row-value">{territory.coast.length ? "Yes" : "No"}</strong></div>
          <div className="card-row"><span>Buildings</span><strong className="card-row-value">{territory.buildings.length ? territory.buildings.map(building => building.Name).join(", ") : "None"}</strong></div>
        </article>)}
      </div>}
  </div>;
}
export default TerritoriesFlow;
