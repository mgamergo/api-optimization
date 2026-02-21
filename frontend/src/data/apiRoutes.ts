export interface ApiRoute {
  /** Display name for the API */
  api_name: string;
  /** Short description of what this endpoint does */
  description: string;
  /** HTTP method */
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  /** Route path (relative to base URL), e.g. "/get/all" */
  route: string;
  /** Optional path parameters baked into the route */
  path_params?: { key: string; value: string }[];
  /** Optional query parameters appended as ?key=value */
  query_params?: { key: string; value: string }[];
  /** Optional tag/category for grouping */
  tag?: string;
}

/**
 * ─── ADD NEW API ROUTES HERE ───────────────────────────────────────────
 * Just append a new object to this array and the UI will pick it up
 * automatically. Path and query params are sent as-is — edit values
 * directly in this file.
 * ───────────────────────────────────────────────────────────────────────
 */
export const apiRoutes: ApiRoute[] = [
  {
    api_name: "Fetch All Records",
    description:
      "Fetches all 1 000 000 records in a single query — no pagination or optimization.",
    method: "GET",
    route: "/get/all",
    tag: "Baseline",
  },
  {
    api_name: "Paginated Fetch (Page 1)",
    description:
      "Offset-based pagination — fetches the first batch of 1,000 records ordered by createdAt DESC.",
    method: "GET",
    route: "/get/paginated",
    query_params: [{ key: "page", value: "1" }],
    tag: "Pagination",
  },
  {
    api_name: "Paginated Fetch (Page 5)",
    description:
      "Offset-based pagination — fetches the 5th batch to observe deeper-offset performance.",
    method: "GET",
    route: "/get/paginated",
    query_params: [{ key: "page", value: "5" }],
    tag: "Pagination",
  },
  {
    api_name: "Paginated Fetch (Page 10)",
    description:
      "Offset-based pagination — fetches the last batch to compare worst-case offset cost.",
    method: "GET",
    route: "/get/paginated",
    query_params: [{ key: "page", value: "10" }],
    tag: "Pagination",
  },
  {
    api_name: "Non-Indexed Fetch (Score_un_indexed>950)",
    description:
      "Fetches records based on a non-indexed field to demonstrate worst-case performance.",
    method: "GET",
    route: "/get/unindexed",
    query_params: [{ key: "score_un_indexed", value: "950" }],
    tag: "Indexing",
  },
  {
    api_name: "Indexed Fetch (Score>950)",
    description:
      "Fetches records with indexed score greater than 950 to demonstrate best-case performance.",
    method: "GET",
    route: "/get/indexed",
    query_params: [{ key: "score", value: "950" }],
    tag: "Indexing",
  },
];
