import type { Selection } from "../../types/Selection";
import type { Nation } from "../../types/Nation";

import ShopFlow from "../../commands/flows/ShopFlow";
import TerritoryFlow from "./outputs/TerritoryInfo";
import NationFlow from "./outputs/NationInfo";
import TerritoriesInfo from "./outputs/TerritoriesInfo";
import "../../commands/styles.css";
import SetTaxFlow from "../../commands/flows/SetTaxFlow";
import BalanceFlow from "../../commands/flows/BalanceFlow";
import InventoryFlow from "../../commands/flows/InventoryFlow";
import BordersFlow from "../../commands/flows/BordersFlow";
import CollectFlow from "../../commands/flows/CollectFlow";
import BuyFlow from "../../commands/flows/BuyFlow";
import DeployFlow from "../../commands/flows/DeployFlow";
import IncomeFlow from "../../commands/flows/IncomeFlow";
import AllyFlow from "../../commands/flows/AllyFlow";
import NapFlow from "../../commands/flows/NapFlow";
import DeclareWarFlow from "../../commands/flows/DeclareWarFlow";
import WarsFlow from "../../commands/flows/WarFlow";
import GiveFlow from "../../commands/flows/GiveFlow";
import MergeFlow from "../../commands/flows/MergeFlow";
import DisbandFlow from "../../commands/flows/DisbandFlow";
import SplitFlow from "../../commands/flows/SplitFlow";
import AttackFlow from "../../commands/flows/AttackFlow";
import MoveFlow from "../../commands/flows/MoveFlow";
import ForcesFlow from "../../commands/flows/ForcesFlow";
import TerritoriesFlow from "../../commands/flows/TerritoriesFlow";
import ResflowFlow from "../../commands/flows/ResflowFlow";
import BuildFlow from "../../commands/flows/BuildFlow";
import LoadCarrierFlow from "../../commands/flows/LoadCarrierFlow";
import TopFlow from "../../commands/flows/TopFlow";
import PaveFlow from "../../commands/flows/PaveFlow";
import CreateTheaterFlow from "../../commands/flows/CreateTheaterFlow";
import TheatersFlow from "../../commands/flows/TheatersFlow";
import TrustFlow from "../../commands/flows/TrustFlow";
import EnemyFlow from "../../commands/flows/EnemyFlow";
import CedeFlow from "../../commands/flows/CedeFlow";

interface OutputPanelProps {
    selection: Selection;
    activeCommand: string | null;
    nation: Nation | null;
    nations: Nation[];
}

function OutputPanel({
    selection,
    activeCommand,
    nation,
    nations
}: OutputPanelProps) {
    const selectedTerritory =
        selection?.type === "tile" && selection.tile.type === "territory"
            ? selection.tile
            : null;

    const singleTerritoryCommands = new Set([
        "deploy",
        "merge",
        "split",
        "disband",
        "attack",
        "move",
        "forces",
        "army",
        "navy",
        "airforce",
        "build",
        "borders",
        "cede",
    ]);

    if (
        selection?.type === "tiles" &&
        activeCommand !== null &&
        singleTerritoryCommands.has(activeCommand)
    ) {
        return (
            <section className="output-panel">
                <p className="command-empty">
                    This command does not support multi-tile selection.
                    Select one territory normally to continue.
                </p>
            </section>
        );
    }

    return (
        <section className="output-panel">
            {activeCommand === "shop" ? (
                <ShopFlow nation={nation} />
            ) : activeCommand === "settax" ? (
                <SetTaxFlow />
            ) : activeCommand === "bal" ? (
                <BalanceFlow />
            ) : activeCommand === "inv" ? (
                <InventoryFlow />
            ) : activeCommand === "borders" ? (
                <BordersFlow selection={selection} />
            ) : activeCommand === "collect" ? (
                <CollectFlow />
            ) : activeCommand === "income" ? (
                <IncomeFlow />
            ) : activeCommand === "buy" ? (
                <BuyFlow />
            ) : activeCommand === "wars" ? (
                <WarsFlow />
            ) : activeCommand === "theaters" ? (
                <TheatersFlow />
            ) : activeCommand === "deploy" ? (
                <DeployFlow
                    territory={selectedTerritory}
                />
            ) : activeCommand === "ally" ? (
                <AllyFlow
                    nation={
                        selection?.type === "nation"
                            ? selection.nation
                            : null
                    }
                />
            ) : activeCommand === "nap" ? (
                <NapFlow
                    key={selection?.type === "nation" ? selection.nation.name : ""}
                    nation={
                        selection?.type === "nation"
                            ? selection.nation
                            : null
                    }
                />
            ) : activeCommand === "trust" ? (
                <TrustFlow
                    key={selection?.type === "nation" ? selection.nation.name : ""}
                    nation={
                        selection?.type === "nation"
                            ? selection.nation
                            : null
                    }
                />
            ) : activeCommand === "enemy" ? (
                <EnemyFlow
                    key={selection?.type === "nation" ? selection.nation.name : ""}
                    nation={
                        selection?.type === "nation"
                            ? selection.nation
                            : null
                    }
                />
            ) : activeCommand === "declarewar" ? (
                <DeclareWarFlow
                    nation={
                        selection?.type === "nation"
                            ? selection.nation
                            : null
                    }
                />
            ) : activeCommand === "give" ? (
                <GiveFlow
                    nation={
                        selection?.type === "nation"
                            ? selection.nation
                            : null
                    }
                />
            ) : activeCommand === "cede" ? (
                <CedeFlow
                    territory={selectedTerritory}
                    nation={
                        selection?.type === "nation"
                            ? selection.nation
                            : null
                    }
                />
            ) : activeCommand === "merge" ? (
                <MergeFlow
                    territory={selectedTerritory?.name ?? null}
                />
            ) : activeCommand === "split" ? (
                <SplitFlow
                    territory={selectedTerritory?.name ?? null}
                />
            ) : activeCommand === "disband" ? (
                <DisbandFlow
                    territory={selectedTerritory?.name ?? null}
                />
            ) : activeCommand === "attack" ? (
                <AttackFlow
                    terrInput={selectedTerritory}
                />
            ) : activeCommand === "move" ? (
                <MoveFlow
                    territory={selectedTerritory}
                />
            ) : activeCommand === "forces" ? (
                <ForcesFlow selectedTerritory={selectedTerritory?.name ?? null} />
            ) : activeCommand === "resflow" ? (
                <ResflowFlow />
            ) : activeCommand === "loadcarrier" ? (
                <LoadCarrierFlow />
            ) : activeCommand === "build" ? (
                <BuildFlow
                    territory={selectedTerritory}
                />
            ) : activeCommand === "pave" ? (
                <PaveFlow selection={selection} />
            ) : activeCommand === "createtheater" ? (
                <CreateTheaterFlow selection={selection} />
            ) : activeCommand === "army" ? (
                <ForcesFlow domain="ground" selectedTerritory={selectedTerritory?.name ?? null} />
            ) : activeCommand === "navy" ? (
                <ForcesFlow domain="naval" selectedTerritory={selectedTerritory?.name ?? null} />
            ) : activeCommand === "airforce" ? (
                <ForcesFlow domain="air" selectedTerritory={selectedTerritory?.name ?? null} />
            ) : activeCommand === "top" ? (
                <TopFlow />
            ) : activeCommand === "territories" ? (
                <TerritoriesFlow nation={selection?.type === "nation" ? selection.nation.name : null}/>
            ) : selectedTerritory ? (
                <TerritoryFlow territory={selectedTerritory}/>
            ) : selection?.type === "tile" ? (
                <>
                    <h2>{selection.tile.name}</h2>
                    <p>Sea</p>
                </>
            ) : selection?.type === "nation" ? (
                <NationFlow nation={selection.nation} nations={nations}/>
            ) : selection?.type === "tiles" ? (
                <TerritoriesInfo tiles={selection.tiles} />
            ) : (
                <>
                    <h2>Welcome</h2>

                    <p>
                        Select a tile or nation on the map.
                    </p>

                    <br />

                    <p>
                        <b>Left Click:</b> Select Tile
                    </p>

                    <p>
                        <b>Ctrl + Click:</b> Add or remove a tile
                    </p>

                    <p>
                        <b>Shift + Click:</b> Select Nation
                    </p>

                    <p>
                        <b>Ctrl + Shift + Click:</b> Add Nation Territories
                    </p>

                    <p>
                        <b>Escape:</b> Back to Full View
                    </p>
                </>
            )}
        </section>
    );
}

export default OutputPanel;