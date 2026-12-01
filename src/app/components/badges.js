/** `badge` de `ListCard` / `DetailSummaryCard` (objeto, array o nada) como lista sin huecos. */
export const toBadgeList = (badge) => [badge].flat().filter(Boolean);
