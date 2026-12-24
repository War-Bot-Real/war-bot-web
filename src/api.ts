import { supabase } from "./lib/supabase";
import type { CollectResponse } from "./types/Collect";
import type { MapData } from "./types/MapData";
import type { Nation } from "./types/Nation";
import type { Shop } from "./types/Shop";
import type { TerritoryAsBorder } from "./types/Tile";

type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

const API_URL = "https://war-bot-api.vercel.app";

async function fetchRequest(request: string, method: HttpMethod = "GET", body?: object) {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
        throw new Error("User is not logged in");
    }

    const response = await fetch(`${API_URL}/${request}`, {
        method,
        headers: {
            Authorization: `Bearer ${session.access_token}`,
            "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || `API error: ${response.status}`);
    }

    return data;
}

export async function getNations() {
    return fetchRequest('nations');
}

export async function getNation(nation: string): Promise<Nation> {
    return fetchRequest(`nation/${nation}`);
}

export async function getTerritories() {
    return fetchRequest('territories');
}

export async function getNationTerritories(nation: string) {
    return fetchRequest(`territories/${nation}`);
}

export async function getSeas() {
    return fetchRequest('seas');
}

export interface MapResponse {
    url: {
        signedURL: string;
        signedUrl: string;
    };
}

export async function getMapUrl(): Promise<string> {
    const response = await fetch(`${API_URL}/map/expanded_europe/image`);

    if (!response.ok) {
        throw new Error(`Failed to fetch map: ${response.status}`);
    }

    const data: MapResponse = await response.json();

    return data.url.signedUrl;
}

export async function getSeaMapUrl(): Promise<string> {
    const response = await fetch(`${API_URL}/map/expanded_europe/seaimage`);

    if (!response.ok) {
        throw new Error(`Failed to fetch map: ${response.status}`);
    }

    const data: MapResponse = await response.json();

    return data.url.signedUrl;
}

export async function getMapData(): Promise<MapData> {
  return fetchRequest('map/expanded_europe/data')
}

export async function getShop(): Promise<Shop> {
    return fetchRequest('shop');
}

export async function me() {
    return fetchRequest('me');
}

export async function setTax(rate: number) {
    return fetchRequest(`settax/${rate}`, "PATCH");
}

export async function getBalance() {
    return fetchRequest(`bal`);
}

export async function getInventory() {
    return fetchRequest(`inv`);
}

export async function getBorders(territory: string): Promise<TerritoryAsBorder[]> {
    return fetchRequest(`borders/terr/${territory}`);
}

export async function getNationBorders(nation: string): Promise<TerritoryAsBorder[]> {
    return fetchRequest(`borders/nation/${nation}`);
}

export async function collect(): Promise<CollectResponse> {
    return fetchRequest(`collect`, "POST");
}

export async function getIncome() {
    return fetchRequest(`income`);
}

export async function buy(item: string, quantity: number) {
    return fetchRequest(`buy`, "POST", {item, quantity});
}

export async function deploy(territory: string, unit: string, quantity: number) {
    return fetchRequest(`deploy`, "POST", {territory, unit, quantity});
}

export async function generateDiscordLink() {
    return fetchRequest("discord/link/generate", "POST");
}

export async function skipDiscordLinking() {
  return fetchRequest("discord/link/skip", "PATCH")
}

export async function ally(nation: string) {
    return fetchRequest(`ally/${nation}`, "POST");
}

export async function nap(nation: string) {
    return fetchRequest(`nap/${nation}`, "POST");
}

export async function trust(nation: string) {
    return fetchRequest(`trust/${nation}`, "POST");
}

export async function makeEnemy(nation: string) {
    return fetchRequest(`enemy/${nation}`, "POST");
}

export async function declareWar(nation: string) {
    return fetchRequest("declarewar", "POST", {nation});
}

export async function getMessages() {
    return fetchRequest("messages");
}

export async function getLastRead() {
    return fetchRequest("last/read");
}

export async function readCategory(category: string) {
    return fetchRequest(`read/${category}`, "POST");
}

export async function getWars() {
    return fetchRequest(`wars`);
}

export async function top(category: string) {
    return fetchRequest(`top/${encodeURIComponent(category)}`);
}

export async function give(nation: string, money: number, message: string = "") {
    return fetchRequest(`give`, "POST", {nation, money, message});
}

export async function getForces(domain?: string) {
    let url = "forces"
    if (domain) {
      url += `?domain=${domain}`
    }
    return fetchRequest(url, "GET");
}

export async function merge(units: string[]) {
    return fetchRequest(`merge`, "POST", {units});
}

export async function split(unit: string, parts?: string) {
    if (!parts) {
      return fetchRequest(`split`, "POST", {unit});
    }
    return fetchRequest(`split`, "POST", {unit, parts});
}

export async function disband(unit: string) {
    return fetchRequest(`disband/${unit}`, "POST");
}

export async function attack(target: string, units: string[]) {
    return fetchRequest(`attack`, "POST", {target, units});
}

export async function getGameTime() {
  return fetchRequest("gametime");
}

export async function move(target: string, units: string[]) {
    return fetchRequest(`move`, "POST", {target, units});
}

export async function resflow() {
    return fetchRequest(`resflow`);
}

export async function build(territory: string, building: string) {
    return fetchRequest(`build/${territory}/${building}`, "POST");
}

export async function loadCarrier(carrierId: string, unitIds: string[]) {
    return fetchRequest(`load`, "POST", {carrier: carrierId, units: unitIds});
}

export async function setUsername(username: string) {
    return fetchRequest(`username/${username}`, "PATCH");
}

export async function pavePrices(territory: string) {
    return fetchRequest(`pave/${territory}/prices`);
}

export async function pave(fromTerritory: string, toTerritory: string) {
    return fetchRequest(`pave/${fromTerritory}/${toTerritory}`, "POST");
}

export async function createTheater(name: string, tiles: string[]) {
    return fetchRequest(`theaters/create/${name}`, "POST", {tiles});
}

export async function getTheaters() {
    return fetchRequest(`theaters`);
}

export async function deleteTheater(name: string) {
    return fetchRequest(`theaters/${name}`, "DELETE");
}

export async function addToTheater(name: string, tiles: string[]) {
    return fetchRequest(`theaters/add/${name}`, "POST", {tiles});
}

export async function removeFromTheater(name: string, tiles: string[]) {
    return fetchRequest(`theaters/remove/${name}`, "POST", {tiles});
}

export async function resetGame() {
    return fetchRequest(`reset`, "POST");
}

export async function cede(territory: string, nation: string) {
    return fetchRequest(`cede/${territory}/${nation}`, "POST");
}