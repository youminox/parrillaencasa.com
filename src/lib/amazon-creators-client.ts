import { AMAZON_TAG_ES } from "@/lib/amazon";

const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const CACHE_TTL_MS = 10 * 60 * 1000;
const ASIN_RE = /^[A-Z0-9]{10}$/;

export interface LiveAmazonItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface LiveAmazonVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  search_queries?: string[];
  variation_asin?: string;
}

export interface AmazonBundleResponse {
  ok: boolean;
  live: boolean;
  country: "ES";
  partner_tag: string;
  reason?: string;
  items: Record<string, LiveAmazonItem>;
  searches: Record<string, LiveAmazonItem[]>;
  dimensions: string[];
  variations: LiveAmazonVariation[];
}

export interface AmazonVariationsResponse {
  ok: boolean;
  live: boolean;
  asin: string;
  dimensions: string[];
  variations: LiveAmazonVariation[];
}

export interface AmazonSearchResponse {
  ok: boolean;
  live: boolean;
  results: LiveAmazonItem[];
}

const EMPTY_BUNDLE: AmazonBundleResponse = {
  ok: false,
  live: false,
  country: "ES",
  partner_tag: AMAZON_TAG_ES,
  items: {},
  searches: {},
  dimensions: [],
  variations: [],
};

const bundleCache = new Map<
  string,
  { expiresAt: number; data: AmazonBundleResponse }
>();
const bundleInFlight = new Map<string, Promise<AmazonBundleResponse>>();

const variationsCache = new Map<
  string,
  { expiresAt: number; data: AmazonVariationsResponse }
>();
const variationsInFlight = new Map<string, Promise<AmazonVariationsResponse>>();

const searchCache = new Map<
  string,
  { expiresAt: number; data: AmazonSearchResponse }
>();
const searchInFlight = new Map<string, Promise<AmazonSearchResponse>>();

function normalizeBundleRequest(req: AmazonBundleRequest): {
  asins: string[];
  search_queries: string[];
  variation_asin: string;
  cacheKey: string;
} {
  const asins = Array.from(
    new Set(
      (req.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  )
    .sort()
    .slice(0, 10);

  const search_queries = Array.from(
    new Set(
      (req.search_queries || [])
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  ).slice(0, 6);

  const rawVar = String(req.variation_asin || "")
    .trim()
    .toUpperCase();
  const variation_asin = ASIN_RE.test(rawVar) ? rawVar : "";

  const cacheKey = JSON.stringify({
    country: "ES",
    partner_tag: AMAZON_TAG_ES,
    asins,
    search_queries: [...search_queries].sort(),
    variation_asin,
  });

  return { asins, search_queries, variation_asin, cacheKey };
}

export async function fetchAmazonBundleES(
  req: AmazonBundleRequest
): Promise<AmazonBundleResponse> {
  if (typeof window === "undefined") return EMPTY_BUNDLE;

  const { asins, search_queries, variation_asin, cacheKey } =
    normalizeBundleRequest(req);

  if (asins.length === 0 && search_queries.length === 0 && !variation_asin) {
    return EMPTY_BUNDLE;
  }

  const now = Date.now();
  const cached = bundleCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const existing = bundleInFlight.get(cacheKey);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonBundleResponse> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          action: "bundle",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          asins,
          search_queries,
          variation_asin: variation_asin || undefined,
        }),
      });
      if (!res.ok) return EMPTY_BUNDLE;
      const raw = await res.json().catch(() => null);
      if (!raw || raw.ok !== true) return EMPTY_BUNDLE;

      const parsed: AmazonBundleResponse = {
        ok: true,
        live: Boolean(raw.live),
        country: "ES",
        partner_tag: String(raw.partner_tag || AMAZON_TAG_ES),
        reason: typeof raw.reason === "string" ? raw.reason : undefined,
        items:
          raw.items && typeof raw.items === "object"
            ? (raw.items as Record<string, LiveAmazonItem>)
            : {},
        searches:
          raw.searches && typeof raw.searches === "object"
            ? (raw.searches as Record<string, LiveAmazonItem[]>)
            : {},
        dimensions: Array.isArray(raw.dimensions)
          ? (raw.dimensions as string[])
          : [],
        variations: Array.isArray(raw.variations)
          ? (raw.variations as LiveAmazonVariation[])
          : [],
      };

      bundleCache.set(cacheKey, {
        expiresAt: Date.now() + (parsed.live ? CACHE_TTL_MS : 60 * 1000),
        data: parsed,
      });
      return parsed;
    } catch {
      return EMPTY_BUNDLE;
    } finally {
      clearTimeout(timer);
      bundleInFlight.delete(cacheKey);
    }
  })();

  bundleInFlight.set(cacheKey, promise);
  return promise;
}

export async function fetchAmazonVariationsES(
  rawAsin: string
): Promise<AmazonVariationsResponse> {
  const asin = String(rawAsin || "")
    .trim()
    .toUpperCase();
  const empty: AmazonVariationsResponse = {
    ok: false,
    live: false,
    asin,
    dimensions: [],
    variations: [],
  };
  if (typeof window === "undefined" || !ASIN_RE.test(asin)) return empty;

  const cacheKey = `ES:${AMAZON_TAG_ES}:${asin}`;
  const cached = variationsCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const existing = variationsInFlight.get(cacheKey);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonVariationsResponse> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          action: "variations",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          asin,
        }),
      });
      if (!res.ok) return empty;
      const raw = await res.json().catch(() => null);
      if (!raw || raw.ok !== true) return empty;

      const parsed: AmazonVariationsResponse = {
        ok: true,
        live: Boolean(raw.live),
        asin,
        dimensions: Array.isArray(raw.dimensions)
          ? (raw.dimensions as string[])
          : [],
        variations: Array.isArray(raw.variations)
          ? (raw.variations as LiveAmazonVariation[])
          : [],
      };
      variationsCache.set(cacheKey, {
        expiresAt: Date.now() + (parsed.live ? CACHE_TTL_MS : 2 * 60 * 1000),
        data: parsed,
      });
      return parsed;
    } catch {
      return empty;
    } finally {
      clearTimeout(timer);
      variationsInFlight.delete(cacheKey);
    }
  })();

  variationsInFlight.set(cacheKey, promise);
  return promise;
}

export async function fetchAmazonSearchES(
  keywords: string,
  limit = 3
): Promise<AmazonSearchResponse> {
  const clean = String(keywords || "").trim();
  const empty: AmazonSearchResponse = { ok: false, live: false, results: [] };
  if (typeof window === "undefined" || !clean) return empty;

  const clampedLimit = Math.min(Math.max(limit, 1), 6);
  const cacheKey = `ES:${AMAZON_TAG_ES}:${clampedLimit}:${clean.toLowerCase()}`;
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const existing = searchInFlight.get(cacheKey);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonSearchResponse> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          action: "search",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          keywords: clean,
          limit: clampedLimit,
        }),
      });
      if (!res.ok) return empty;
      const raw = await res.json().catch(() => null);
      if (!raw || raw.ok !== true) return empty;

      const parsed: AmazonSearchResponse = {
        ok: true,
        live: Boolean(raw.live),
        results: Array.isArray(raw.results)
          ? (raw.results as LiveAmazonItem[])
          : [],
      };
      searchCache.set(cacheKey, {
        expiresAt: Date.now() + (parsed.live ? CACHE_TTL_MS : 60 * 1000),
        data: parsed,
      });
      return parsed;
    } catch {
      return empty;
    } finally {
      clearTimeout(timer);
      searchInFlight.delete(cacheKey);
    }
  })();

  searchInFlight.set(cacheKey, promise);
  return promise;
}

export function formatFetchedAtES(iso?: string | null): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return "";
  }
}
