import type { Nation } from "../../../types/Nation";
import Flag from "../../Flag";

interface NationFlowProps {
    nation: Nation;
    nations: Nation[];
}

function NationFlow({
    nation,
    nations
}: NationFlowProps) {
    return (
        <>
            <h2>
              <Flag code={nation.flag}></Flag> 
              {nation.name}
            </h2>

            <p>
                <strong>Ideology:</strong>{" "}
                {nation.ideology}
            </p>

            <p>
                <strong>Capital:</strong>{" "}
                {nation.capital}
            </p>

            <p>
              <strong>Allies:</strong>{" "}
              {nation.diplomacy.Allies.length === 0 ? "None" : nation.diplomacy.Allies.map(ally => {
                return <>
                  <Flag className="mini-flag" code={nations.find(n => n.name === ally)?.flag ?? ""}></Flag> {ally}
                </>
              })}
            </p>

            <p>
              <strong>Non-Aggression Pacts:</strong>{" "}
              {nation.diplomacy["Non-Aggression Pacts"].length === 0 ? "None" : nation.diplomacy["Non-Aggression Pacts"].map(nap => {
                return <>
                  <Flag className="mini-flag" code={nations.find(n => n.name === nap)?.flag ?? ""}></Flag> {nap}
                </>
              })}
            </p>

            <p>
              <strong>Trusts:</strong>{" "}
              {nation.diplomacy.Trusted.length === 0 ? "None" : nation.diplomacy.Trusted.map(trusted => {
                return <>
                  <Flag className="mini-flag" code={nations.find(n => n.name === trusted)?.flag ?? ""}></Flag> {trusted}
                </>
              })}
            </p>

            
            <p>
              <strong>Enemies:</strong>{" "}
              {nation.diplomacy.Enemies.length === 0 ? "None" : nation.diplomacy.Enemies.map(enemy => {
                return <>
                  <Flag className="mini-flag" code={nations.find(n => n.name === enemy)?.flag ?? ""}></Flag> {enemy}
                </>
              })}
            </p>
        </>
    );
}

export default NationFlow;