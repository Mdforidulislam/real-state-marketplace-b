export type LocationDocument = {
  id: string;
  name: string;
  type: string;
  parentName?: string;
  popularity: number;
  searchableText: string;
  meilisearchId?: string; // ← NEW: Composite key for Meilisearch
};
