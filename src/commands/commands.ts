import type { Command } from "./types";

export const commands: Command[] = [
    {
        id: "shop",
        name: "Shop",
        context: "general",
        requiresNation: false
    },
    {
        id: "settax",
        name: "Set Tax",
        context: "general",
        requiresNation: true
    },
    {
        id: "collect",
        name: "Collect Income",
        context: "general",
        requiresNation: true
    },
    {
        id: "income",
        name: "View Income",
        context: "general",
        requiresNation: true
    },
    {
        id: "deploy",
        name: "Deploy Unit",
        context: "territory",
        requiresNation: true
    },
    {
        id: "bal",
        name: "View Balance",
        context: "general",
        requiresNation: true
    },
    {
        id: "buy",
        name: "Buy",
        context: "general",
        requiresNation: true
    },
    {
        id: "inv",
        name: "Inventory",
        context: "general",
        requiresNation: true
    },
    {
        id: "territories",
        name: "Territories",
        context: "nation",
        requiresNation: false
    },
    {
        id: "top",
        name: "Top",
        context: "general",
        requiresNation: false
    },
    {
        id: "declarewar",
        name: "Declare War",
        context: "nation",
        requiresNation: true
    },
    {
        id: "wars",
        name: "Wars",
        context: "general",
        requiresNation: false
    },
    {
        id: "theaters",
        name: "Theaters",
        context: "general",
        requiresNation: true
    },
    {
        id: "resign",
        name: "Resign",
        context: "general",
        requiresNation: true
    },
    {
        id: "attack",
        name: "Attack",
        context: "territory",
        requiresNation: true
    },
    {
        id: "move",
        name: "Move Units",
        context: "territory",
        requiresNation: true
    },
    {
        id: "give",
        name: "Give",
        context: "nation",
        requiresNation: true
    },
    {
        id: "cede",
        name: "Cede",
        context: "territory",
        requiresNation: true
    },
    {
        id: "build",
        name: "Build",
        context: "territory",
        requiresNation: true
    },
    {
        id: "pave",
        name: "Pave Rail",
        context: "territory",
        requiresNation: true
    },
    {
        id: "createtheater",
        name: "Create Theater",
        context: "territory",
        requiresNation: true
    },
    {
        id: "borders",
        name: "Borders",
        context: "territory",
        requiresNation: false
    },
    {
        id: "ally",
        name: "Ally Nation",
        context: "nation",
        requiresNation: true
    },
    {
        id: "nap",
        name: "Non-Aggression Pact",
        context: "nation",
        requiresNation: true
    },
    {
        id: "trust",
        name: "Trust Nation",
        context: "nation",
        requiresNation: true
    },
    {
        id: "enemy",
        name: "Make Enemy",
        context: "nation",
        requiresNation: true
    },
    {
        id: "merge",
        name: "Merge Units",
        context: "general",
        requiresNation: true
    },
    {
        id: "split",
        name: "Split Unit",
        context: "general",
        requiresNation: true
    },
    {
        id: "disband",
        name: "Disband Unit",
        context: "general",
        requiresNation: true
    },
    {
        id: "forces",
        name: "Forces",
        context: "general",
        requiresNation: true
    },
    {
        id: "army",
        name: "Army",
        context: "general",
        requiresNation: true
    },
    {
        id: "navy",
        name: "Navy",
        context: "general",
        requiresNation: true
    },
    {
        id: "airforce",
        name: "Air Force",
        context: "general",
        requiresNation: true
    },
    {
        id: "resflow",
        name: "Resource Flow",
        context: "general",
        requiresNation: true
    },
    {
        id: "loadcarrier",
        name: "Load Carrier",
        context: "general",
        requiresNation: true
    }
];