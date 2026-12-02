// Filled in by File › New from Template from the options picked. Change
// them here as the game grows (the menus' pieces for an option that was
// off were taken out of the project, so add those back first).

/** "single" = against the computer, "multi" = two players on one machine */
export const PLAYERS = "{{option.players}}" === "single" ? "single" : "multi";
/** online matches: a desktop build hosts one, the web joins one */
export const ONLINE = "{{option.online}}" === "true";
/** where the game runs: "offline" (one HTML file), "hosted" (a web server), "electron", "steam" */
export const TARGET = "{{option.target}}";
