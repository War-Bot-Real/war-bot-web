import type { Nation } from "./Nation";

export interface Player {
  id: number,
  auth_user_id: string,
  discord_id: number,
  admin: boolean,
  username: string,
  nation: Nation | null
  linking_skipped: boolean
}