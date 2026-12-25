export interface AiExplain {
  ringkasan: string;
  skill?: string[];
  cocok?: string;
  tips?: string;
}

export interface Job {
  id: string;
  title: string;
  url: string;
  kind: "project" | "job";
  cat: string;
  source: string;
  source_label: string;
  company: string | null;
  location: string | null;
  budget_min: number | null;
  budget_max: number | null;
  currency: string | null;
  bids: number | null;
  bid_avg: number | null;
  desc: string | null;
  summary: string | null;
  tags: string[];
  posted: string | null;
  posted_ts: number | null;
  first_seen: number;
  stale: boolean;
  ai: AiExplain | null;
  ai_ts: number | null;
}

export interface Filters {
  cat: string;
  kind: string;
  sort: string;
  src: string;
  q: string;
  stale: boolean;
  page: number;
  per: number;
}

export interface RowMeta {
  key: string;
  label: string;
  count: number;
}

export interface Meta {
  total: number;
  active: number;
  stale_count: number;
  new_count: number;
  new24: number;
  projects: number;
  remote: number;
  ai: number;
  budgetUsd: number;
  cats: RowMeta[];
  sources: RowMeta[];
  refreshed: string | null;
}
