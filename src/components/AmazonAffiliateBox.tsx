"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AmazonProductRecommendation,
  AmazonStoreRegion,
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundleES,
  fetchAmazonSearchES,
  fetchAmazonVariationsES,
  formatFetchedAtES,
  type AmazonBundleResponse,
  type LiveAmazonItem,
  type LiveAmazonVariation,
} from "@/lib/amazon-creators-client";
import { trackClick } from "@/lib/client-constants";

interface AmazonAffiliateBoxProps {
  variant: "verdict" | "vs" | "inline" | "showcase" | "sidebar";
  sectionTitle: string;
  sectionSubtitle: string;
  products: [
    AmazonProductRecommendation,
    AmazonProductRecommendation,
    AmazonProductRecommendation,
  ];
  vsCompetitor?: AmazonProductRecommendation;
  source?: string;
}

function CategoryIcon({
  type,
}: {
  type: AmazonProductRecommendation["categoryType"];
}) {
  if (type === "contact-grill") {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-orange-900 border border-orange-300/70 text-2xl">
        🥪
      </div>
    );
  }
  if (type === "griddler-180") {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-900 border border-amber-300/70 text-2xl">
        🥩
      </div>
    );
  }
  if (type === "smokeless-open") {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-900 border border-emerald-300/70 text-2xl">
        💨
      </div>
    );
  }
  if (type === "smart-xl") {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-orange-400 border border-zinc-700 text-2xl">
        🔥
      </div>
    );
  }
  if (type === "replacement-plate") {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-amber-300 border border-slate-700 text-2xl">
        🧩
      </div>
    );
  }
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#18181b] text-[#fdba74] border border-[#ea580c]/50 shadow-2xs text-2xl">
      🌡️
    </div>
  );
}

function ProductThumb({
  imageUrl,
  alt,
  categoryType,
  size = "md",
}: {
  imageUrl?: string | null;
  alt: string;
  categoryType: AmazonProductRecommendation["categoryType"];
  size?: "sm" | "md" | "lg";
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  if (!imageUrl || failed) {
    return <CategoryIcon type={categoryType} />;
  }

  const sizeClasses =
    size === "sm"
      ? "h-16 w-16 p-1.5 rounded-xl"
      : size === "lg"
        ? "h-40 w-full sm:h-44 p-3 rounded-2xl"
        : "h-24 w-24 p-2 rounded-2xl";

  return (
    <div
      className={`shrink-0 overflow-hidden bg-white border border-stone-200/90 flex items-center justify-center shadow-2xs ${sizeClasses}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}

function LivePriceBlock({
  region,
  live,
  priceDisplay,
  listPriceDisplay,
  savingsPercentage,
  inStock,
  isOutOfStock,
  compact = false,
}: {
  region: AmazonStoreRegion;
  live: boolean;
  priceDisplay?: string | null;
  listPriceDisplay?: string | null;
  savingsPercentage?: number | null;
  inStock?: boolean;
  isOutOfStock?: boolean;
  compact?: boolean;
}) {
  if (region !== "ES" || !live) return null;

  if (isOutOfStock) {
    return (
      <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-300 px-2.5 py-1 text-[11px] font-bold text-amber-900">
        <span>⚠️ Temporalmente sin stock</span>
      </div>
    );
  }

  if (!priceDisplay) return null;

  const showList =
    Boolean(listPriceDisplay) && listPriceDisplay !== priceDisplay;
  const showSavings =
    typeof savingsPercentage === "number" && savingsPercentage > 0;

  return (
    <div className={`mt-2 flex flex-wrap items-center gap-x-2 gap-y-1`}>
      <span
        className={`font-display font-extrabold text-zinc-950 ${
          compact ? "text-base" : "text-xl"
        }`}
      >
        {priceDisplay}
      </span>
      {showList && (
        <span className="text-xs font-semibold text-zinc-400 line-through">
          {listPriceDisplay}
        </span>
      )}
      {showSavings && (
        <span className="inline-flex items-center rounded-full bg-emerald-100 border border-emerald-200 px-2 py-0.5 text-[11px] font-extrabold text-emerald-800">
          -{savingsPercentage}%
        </span>
      )}
      {inStock && (
        <span className="inline-flex items-center text-[11px] font-bold text-emerald-700">
          ✓ En stock
        </span>
      )}
    </div>
  );
}

export default function AmazonAffiliateBox({
  variant,
  sectionTitle,
  sectionSubtitle,
  products,
  vsCompetitor,
  source = "article",
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonBundleResponse | null>(null);
  const [variations, setVariations] = useState<LiveAmazonVariation[]>([]);
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<
    string | null
  >(null);
  const [oosAlts, setOosAlts] = useState<Record<string, LiveAmazonItem[]>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const primaryProduct = products[0];
  const rivalProduct = vsCompetitor || products[1];

  const trackedProducts = useMemo(() => {
    if (variant === "vs") return [primaryProduct, rivalProduct];
    if (variant === "sidebar") return products.slice(0, 2);
    return products.slice(0, 3);
  }, [variant, primaryProduct, rivalProduct, products]);

  const requestKey = useMemo(
    () =>
      trackedProducts
        .map((p) => `${p.id}:${p.asinES || ""}:${p.queryES}`)
        .join("|"),
    [trackedProducts]
  );

  // Fetch live ES bundle via Creators API proxy (deduped + cached)
  useEffect(() => {
    if (region !== "ES") {
      setBundle(null);
      setVariations([]);
      setSelectedVariationAsin(null);
      setOosAlts({});
      return;
    }

    let cancelled = false;
    const asins = trackedProducts
      .map((p) => p.asinES)
      .filter((a): a is string => Boolean(a));
    const search_queries = trackedProducts
      .map((p) => p.queryES)
      .filter((q): q is string => Boolean(q))
      .slice(0, 6);
    const variation_asin = primaryProduct.asinES || undefined;

    fetchAmazonBundleES({ asins, search_queries, variation_asin }).then(
      async (res) => {
        if (cancelled) return;
        setBundle(res);

        // If bundle already returned variations, store them
        if (res.variations.length > 1) {
          setVariations(res.variations);
        } else if (res.live) {
          // Discover primary ASIN from SearchItems to check variations automatically
          const primaryLive =
            (primaryProduct.asinES &&
              res.items[primaryProduct.asinES.toUpperCase()]) ||
            res.searches[primaryProduct.queryES]?.[0] ||
            null;
          if (primaryLive?.asin && !primaryProduct.asinES) {
            const vRes = await fetchAmazonVariationsES(primaryLive.asin);
            if (!cancelled && vRes.live && vRes.variations.length > 1) {
              setVariations(vRes.variations);
            }
          }
        }

        // Check out-of-stock products for in-stock alternatives via SearchItems
        const nextAlts: Record<string, LiveAmazonItem[]> = {};
        for (const p of trackedProducts) {
          const item =
            (p.asinES && res.items[p.asinES.toUpperCase()]) ||
            res.searches[p.queryES]?.[0] ||
            null;
          if (item?.is_out_of_stock) {
            const fromBundle = (res.searches[p.queryES] || []).filter(
              (cand) =>
                cand.asin !== item.asin && cand.in_stock && !cand.is_out_of_stock
            );
            if (fromBundle.length > 0) {
              nextAlts[p.id] = fromBundle.slice(0, 2);
            } else {
              const sRes = await fetchAmazonSearchES(p.queryES, 3);
              if (!cancelled && sRes.live) {
                const inStockCands = sRes.results.filter(
                  (cand) =>
                    cand.asin !== item.asin &&
                    cand.in_stock &&
                    !cand.is_out_of_stock
                );
                if (inStockCands.length > 0) {
                  nextAlts[p.id] = inStockCands.slice(0, 2);
                }
              }
            }
          }
        }
        if (!cancelled) setOosAlts(nextAlts);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [region, requestKey, trackedProducts, primaryProduct]);

  const changeRegion = (next: AmazonStoreRegion) => {
    setRegion(next);
    try {
      window.localStorage.setItem("pec_amazon_region_v2", next);
    } catch {
      // ignore
    }
  };

  const storeName =
    region === "US" ? "Amazon.com (EE. UU.)" : "Amazon.es (España)";
  const shortStore = region === "US" ? "Amazon.com" : "Amazon.es";
  const activeTag = region === "US" ? AMAZON_TAG_US : AMAZON_TAG_ES;
  const isLiveES = region === "ES" && Boolean(bundle?.live);

  const getLiveItem = (
    prod: AmazonProductRecommendation
  ): LiveAmazonItem | null => {
    if (!isLiveES || !bundle) return null;
    if (prod.asinES) {
      const byAsin = bundle.items[prod.asinES.toUpperCase()];
      if (byAsin) return byAsin;
    }
    const list = bundle.searches[prod.queryES];
    if (Array.isArray(list) && list.length > 0) {
      return list[0];
    }
    return null;
  };

  const activeVariation = useMemo(() => {
    if (!isLiveES || variations.length <= 1 || !selectedVariationAsin) {
      return null;
    }
    return variations.find((v) => v.asin === selectedVariationAsin) || null;
  }, [isLiveES, variations, selectedVariationAsin]);

  const resolveProductData = (
    prod: AmazonProductRecommendation,
    applyVariation = false
  ) => {
    const live = getLiveItem(prod);
    const useVar = applyVariation && activeVariation;
    const imageUrl = useVar
      ? activeVariation.image_url ||
        live?.image_large_url ||
        live?.image_medium_url ||
        null
      : live?.image_large_url || live?.image_medium_url || null;
    const priceDisplay = useVar
      ? activeVariation.price_display
      : live?.price_display || null;
    const listPriceDisplay = useVar
      ? activeVariation.list_price_display
      : live?.list_price_display || null;
    const savingsPercentage = useVar
      ? activeVariation.savings_percentage
      : live?.savings_percentage ?? null;
    const inStock = useVar
      ? activeVariation.in_stock
      : Boolean(live?.in_stock);
    const isOutOfStock = useVar
      ? activeVariation.is_out_of_stock
      : Boolean(live?.is_out_of_stock);
    const url =
      region === "ES"
        ? (useVar && activeVariation.detail_page_url) ||
          live?.detail_page_url ||
          buildAmazonUrl(prod, region)
        : buildAmazonUrl(prod, region);
    const fetchedAt = live?.fetched_at || null;
    const alternatives = isOutOfStock ? oosAlts[prod.id] || [] : [];

    return {
      live: Boolean(live) || Boolean(useVar),
      imageUrl,
      priceDisplay,
      listPriceDisplay,
      savingsPercentage,
      inStock,
      isOutOfStock,
      url,
      fetchedAt,
      alternatives,
    };
  };

  const latestFetchedAt = useMemo(() => {
    if (!isLiveES || !bundle) return "";
    for (const p of trackedProducts) {
      const item =
        (p.asinES && bundle.items[p.asinES.toUpperCase()]) ||
        bundle.searches[p.queryES]?.[0] ||
        null;
      if (item?.fetched_at) return formatFetchedAtES(item.fetched_at);
    }
    return "";
  }, [isLiveES, bundle, trackedProducts]);

  const onAmazonClick = (
    prod: AmazonProductRecommendation,
    pos: string,
    overrideUrl?: string
  ) => {
    const url = overrideUrl || buildAmazonUrl(prod, region);
    trackClick(`${source}-${variant}-${pos}`, {
      article_slug: prod.id,
      article_title: prod.title,
      category: "amazon",
      target_url: url,
    });
  };

  const onAltClick = (alt: LiveAmazonItem, pos: string) => {
    const url =
      alt.detail_page_url ||
      `https://www.amazon.es/dp/${alt.asin}?tag=${AMAZON_TAG_ES}`;
    trackClick(`${source}-${variant}-${pos}`, {
      article_slug: alt.asin,
      article_title: alt.title || alt.asin,
      category: "amazon",
      target_url: url,
    });
  };

  const RegionSwitch = () => (
    <div className="inline-flex items-center gap-1 rounded-full bg-white border border-[var(--line)] px-2.5 py-1 text-[11px] font-bold text-zinc-600">
      <span>Tienda:</span>
      <button
        type="button"
        onClick={() => changeRegion("US")}
        className={`px-2 py-0.5 rounded-full transition cursor-pointer ${
          region === "US"
            ? "bg-[#ea580c] text-white font-extrabold"
            : "hover:text-zinc-900"
        }`}
      >
        🇺🇸 Amazon.com
      </button>
      <button
        type="button"
        onClick={() => changeRegion("ES")}
        className={`px-2 py-0.5 rounded-full transition cursor-pointer ${
          region === "ES"
            ? "bg-[#ea580c] text-white font-extrabold"
            : "hover:text-zinc-900"
        }`}
      >
        🇪🇸 Amazon.es
      </button>
    </div>
  );

  const ViewToggle = ({ dark = false }: { dark?: boolean }) => (
    <div
      className={`inline-flex items-center rounded-full p-0.5 text-[11px] font-bold border ${
        dark
          ? "bg-white/10 border-white/15 text-zinc-200"
          : "bg-white border-[var(--line)] text-zinc-600"
      }`}
    >
      <button
        type="button"
        onClick={() => setViewMode("cards")}
        className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
          viewMode === "cards"
            ? "bg-[#ea580c] text-white font-extrabold"
            : dark
              ? "hover:text-white"
              : "hover:text-zinc-900"
        }`}
      >
        Tarjetas
      </button>
      <button
        type="button"
        onClick={() => setViewMode("table")}
        className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
          viewMode === "table"
            ? "bg-[#ea580c] text-white font-extrabold"
            : dark
              ? "hover:text-white"
              : "hover:text-zinc-900"
        }`}
      >
        Tabla Comparativa
      </button>
    </div>
  );

  const OutOfStockAlternatives = ({
    alternatives,
    posPrefix,
  }: {
    alternatives: LiveAmazonItem[];
    posPrefix: string;
  }) => {
    if (region !== "ES" || alternatives.length === 0) return null;
    return (
      <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50/90 p-3 text-zinc-900">
        <p className="text-[11px] font-extrabold text-amber-900">
          ⚠️ Temporalmente sin stock — Alternativas disponibles en Amazon.es:
        </p>
        <div className="mt-2 space-y-2">
          {alternatives.map((alt, i) => {
            const altUrl =
              alt.detail_page_url ||
              `https://www.amazon.es/dp/${alt.asin}?tag=${AMAZON_TAG_ES}`;
            return (
              <a
                key={alt.asin}
                href={altUrl}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                onClick={() => onAltClick(alt, `${posPrefix}-alt-${i + 1}`)}
                className="flex items-center gap-2.5 rounded-lg bg-white border border-amber-200 p-2 hover:border-[#ea580c] transition"
              >
                {(alt.image_medium_url || alt.image_large_url) && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={alt.image_medium_url || alt.image_large_url || ""}
                    alt={alt.title || "Alternativa en stock"}
                    loading="lazy"
                    className="h-10 w-10 shrink-0 object-contain rounded bg-white p-0.5"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-zinc-900 line-clamp-1">
                    {alt.title || alt.asin}
                  </p>
                  <div className="flex items-center gap-2 text-[11px]">
                    {alt.price_display && (
                      <span className="font-extrabold text-zinc-950">
                        {alt.price_display}
                      </span>
                    )}
                    <span className="font-bold text-emerald-700">
                      ✓ En stock
                    </span>
                  </div>
                </div>
                <span className="shrink-0 text-[11px] font-extrabold text-[#c2410c]">
                  Ver →
                </span>
              </a>
            );
          })}
        </div>
      </div>
    );
  };

  const VariationSelector = () => {
    if (!isLiveES || variations.length <= 1) return null;
    return (
      <div className="mt-4 rounded-2xl border border-stone-200 bg-white/95 p-3">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-600">
          Opciones / variantes disponibles en Amazon.es:
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {variations.slice(0, 8).map((v) => {
            const isSelected = activeVariation?.asin === v.asin;
            return (
              <button
                key={v.asin}
                type="button"
                onClick={() =>
                  setSelectedVariationAsin(isSelected ? null : v.asin)
                }
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  isSelected
                    ? "border-[#ea580c] bg-orange-50 text-[#c2410c] shadow-2xs"
                    : "border-stone-200 bg-white text-zinc-700 hover:border-orange-300"
                }`}
              >
                <span className="max-w-[160px] truncate">{v.label}</span>
                {v.price_display && (
                  <span className="font-extrabold text-zinc-950">
                    {v.price_display}
                  </span>
                )}
                {v.is_out_of_stock && (
                  <span className="text-[10px] text-amber-700">(Sin stock)</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const ComparisonTable = ({
    items,
    dark = false,
  }: {
    items: AmazonProductRecommendation[];
    dark?: boolean;
  }) => (
    <div
      className={`mt-5 overflow-x-auto rounded-2xl border ${
        dark
          ? "border-white/15 bg-white text-zinc-900"
          : "border-[var(--line)] bg-white text-zinc-900"
      }`}
    >
      <table className="w-full min-w-[640px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-stone-200 bg-[#faf8f5] font-display font-extrabold text-zinc-800">
            <th className="p-3">Producto</th>
            <th className="p-3">
              {region === "ES" ? "Precio Amazon.es" : "Disponibilidad"}
            </th>
            <th className="p-3">Espacio</th>
            <th className="p-3">Porciones</th>
            <th className="p-3">Limpieza</th>
            <th className="p-3 text-right">Acción</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200">
          {items.map((item, idx) => {
            const d = resolveProductData(item, idx === 0);
            return (
              <tr key={item.id + idx} className="hover:bg-orange-50/40">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <ProductThumb
                      imageUrl={d.imageUrl}
                      alt={item.title}
                      categoryType={item.categoryType}
                      size="sm"
                    />
                    <div className="min-w-0 max-w-[240px]">
                      <span className="inline-block rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-extrabold text-[#c2410c]">
                        {item.badge}
                      </span>
                      <p className="mt-1 font-display font-extrabold text-zinc-900 line-clamp-2">
                        {item.title}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-3 align-middle">
                  {region === "ES" && d.live && d.isOutOfStock ? (
                    <span className="inline-flex rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                      ⚠️ Temporalmente sin stock
                    </span>
                  ) : region === "ES" && d.live && d.priceDisplay ? (
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display text-sm font-extrabold text-zinc-950">
                          {d.priceDisplay}
                        </span>
                        {typeof d.savingsPercentage === "number" &&
                          d.savingsPercentage > 0 && (
                            <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                              -{d.savingsPercentage}%
                            </span>
                          )}
                      </div>
                      {d.listPriceDisplay &&
                        d.listPriceDisplay !== d.priceDisplay && (
                          <span className="block text-[11px] text-zinc-400 line-through">
                            {d.listPriceDisplay}
                          </span>
                        )}
                      {d.inStock && (
                        <span className="block text-[10px] font-bold text-emerald-700">
                          ✓ En stock
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-zinc-600 font-semibold">
                      Consultar hoy en {shortStore}
                    </span>
                  )}
                </td>
                <td className="p-3 text-zinc-700">
                  {item.specs?.footprintSpace || "Estándar encimera"}
                </td>
                <td className="p-3 text-zinc-700">
                  {item.specs?.servingsCapacity || "—"}
                </td>
                <td className="p-3 text-zinc-700">
                  {item.specs?.cleaningEase || "—"}
                </td>
                <td className="p-3 text-right align-middle">
                  <a
                    href={d.url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    onClick={() =>
                      onAmazonClick(item, `table-${idx + 1}`, d.url)
                    }
                    className="inline-flex whitespace-nowrap items-center justify-center rounded-xl bg-[#ea580c] px-3 py-2 font-display text-[11px] font-extrabold text-white hover:bg-[#c2410c] transition"
                  >
                    Ver en {shortStore} →
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  // 1. VERDICT VARIANT
  if (variant === "verdict") {
    const primaryData = resolveProductData(primaryProduct, true);
    return (
      <section
        aria-label="Recomendación destacada de parrilla eléctrica en Amazon"
        className="my-8 rounded-3xl border-2 border-[#ea580c]/45 bg-gradient-to-br from-[#faf8f5] via-white to-[#ffedd5]/75 p-5 sm:p-7 shadow-[0_20px_50px_-28px_rgba(234,88,12,0.32)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#18181b] px-3 py-1 text-xs font-extrabold text-orange-300">
            {primaryProduct.badge}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <ViewToggle />
            <RegionSwitch />
          </div>
        </div>

        {viewMode === "table" ? (
          <ComparisonTable items={products.slice(0, 3)} />
        ) : (
          <div className="mt-5 grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <ProductThumb
                  imageUrl={primaryData.imageUrl}
                  alt={primaryProduct.title}
                  categoryType={primaryProduct.categoryType}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-zinc-900 leading-snug">
                    {primaryProduct.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-zinc-700 leading-relaxed">
                    {primaryProduct.subtitle}
                  </p>
                  <LivePriceBlock
                    region={region}
                    live={primaryData.live}
                    priceDisplay={primaryData.priceDisplay}
                    listPriceDisplay={primaryData.listPriceDisplay}
                    savingsPercentage={primaryData.savingsPercentage}
                    inStock={primaryData.inStock}
                    isOutOfStock={primaryData.isOutOfStock}
                  />
                </div>
              </div>

              <VariationSelector />
              <OutOfStockAlternatives
                alternatives={primaryData.alternatives}
                posPrefix="verdict"
              />

              {primaryProduct.specs && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-2xl bg-white/95 border border-[var(--line)] p-3.5 text-xs">
                  <div>
                    <span className="font-extrabold text-[#c2410c] uppercase block">
                      🛒 Disponibilidad en Amazon
                    </span>
                    <span className="text-zinc-800 font-semibold">
                      {region === "ES" &&
                      primaryData.live &&
                      primaryData.priceDisplay
                        ? `${primaryData.priceDisplay}${primaryData.inStock ? " · ✓ En stock" : ""}`
                        : primaryProduct.specs.priceRange}
                    </span>
                  </div>
                  <div>
                    <span className="font-extrabold text-[#334155] uppercase block">
                      📐 Espacio que Ocupa
                    </span>
                    <span className="text-zinc-800 font-semibold">
                      {primaryProduct.specs.footprintSpace}
                    </span>
                  </div>
                  <div>
                    <span className="font-extrabold text-[#ea580c] uppercase block">
                      🥩 Porciones Simultáneas
                    </span>
                    <span className="text-zinc-800 font-semibold">
                      {primaryProduct.specs.servingsCapacity}
                    </span>
                  </div>
                  <div>
                    <span className="font-extrabold text-[#16a34a] uppercase block">
                      🧼 Facilidad de Limpieza
                    </span>
                    <span className="text-zinc-800 font-semibold">
                      {primaryProduct.specs.cleaningEase}
                    </span>
                  </div>
                </div>
              )}

              <ul className="mt-4 space-y-1.5 text-xs sm:text-sm text-zinc-700">
                {primaryProduct.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="mt-0.5 font-extrabold text-emerald-700">
                      ✓
                    </span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col items-stretch md:w-64 gap-2.5 rounded-2xl bg-[#18181b] p-4 text-white">
              <span className="text-[11px] font-bold uppercase tracking-wider text-orange-300 text-center">
                Oferta Verificada · {storeName}
              </span>
              {region === "ES" &&
                primaryData.live &&
                primaryData.priceDisplay &&
                !primaryData.isOutOfStock && (
                  <div className="text-center">
                    <p className="font-display text-2xl font-extrabold text-white">
                      {primaryData.priceDisplay}
                    </p>
                    <div className="mt-0.5 flex items-center justify-center gap-2 text-xs">
                      {primaryData.listPriceDisplay &&
                        primaryData.listPriceDisplay !==
                          primaryData.priceDisplay && (
                          <span className="text-zinc-400 line-through">
                            {primaryData.listPriceDisplay}
                          </span>
                        )}
                      {typeof primaryData.savingsPercentage === "number" &&
                        primaryData.savingsPercentage > 0 && (
                          <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[11px] font-extrabold text-emerald-300">
                            -{primaryData.savingsPercentage}%
                          </span>
                        )}
                    </div>
                  </div>
                )}
              <a
                href={primaryData.url}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                onClick={() =>
                  onAmazonClick(primaryProduct, "verdict-cta", primaryData.url)
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#fdba74] via-[#fb923c] to-[#ea580c] px-4 py-3.5 text-center font-display text-sm font-extrabold text-zinc-950 shadow-lg hover:brightness-105 transition"
              >
                <span>{primaryProduct.ctaLabel}</span>
                <span aria-hidden>→</span>
              </a>
              <p className="text-[11px] text-center text-white/70 leading-snug">
                Consulta precio actualizado y compatibilidad en {shortStore}{" "}
                (ID: {activeTag})
              </p>
            </div>
          </div>
        )}

        {isLiveES && latestFetchedAt && (
          <p className="mt-4 text-[11px] text-zinc-500">
            Precio y disponibilidad en Amazon.es actualizados el{" "}
            {latestFetchedAt}. Sujetos a cambios en cualquier momento en Amazon.
          </p>
        )}
      </section>
    );
  }

  // 2. VS VARIANT (Side-by-side comparison)
  if (variant === "vs") {
    const contenders = [primaryProduct, rivalProduct];
    return (
      <section
        aria-label="Comparativa directa de parrillas eléctricas en Amazon"
        className="my-8 rounded-3xl border-2 border-zinc-900/15 bg-gradient-to-b from-[#09090b] to-[#18181b] p-5 sm:p-7 text-white shadow-xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-orange-400">
              ⚖️ Duelo Directo Cara a Cara en Amazon
            </span>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold mt-0.5">
              {sectionTitle}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ViewToggle dark />
            <RegionSwitch />
          </div>
        </div>

        {viewMode === "table" ? (
          <ComparisonTable items={contenders} dark />
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {contenders.map((item, idx) => {
              const d = resolveProductData(item, idx === 0);
              return (
                <div
                  key={item.id + idx}
                  className="flex flex-col justify-between rounded-2xl bg-white p-5 text-zinc-900"
                >
                  <div>
                    <span className="inline-flex rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-extrabold text-[#c2410c]">
                      {item.badge}
                    </span>
                    {d.imageUrl && (
                      <div className="mt-3">
                        <ProductThumb
                          imageUrl={d.imageUrl}
                          alt={item.title}
                          categoryType={item.categoryType}
                          size="lg"
                        />
                      </div>
                    )}
                    <h4 className="mt-3 font-display text-lg font-extrabold leading-snug">
                      {item.title}
                    </h4>
                    <LivePriceBlock
                      region={region}
                      live={d.live}
                      priceDisplay={d.priceDisplay}
                      listPriceDisplay={d.listPriceDisplay}
                      savingsPercentage={d.savingsPercentage}
                      inStock={d.inStock}
                      isOutOfStock={d.isOutOfStock}
                    />
                    <p className="mt-1.5 text-xs text-zinc-600 leading-relaxed">
                      {item.subtitle}
                    </p>
                    {idx === 0 && <VariationSelector />}
                    <OutOfStockAlternatives
                      alternatives={d.alternatives}
                      posPrefix={`vs-${idx + 1}`}
                    />
                    {item.specs && (
                      <div className="mt-3 space-y-1 rounded-xl bg-[#faf8f5] p-3 text-xs border border-stone-200">
                        <p>
                          <strong>🛒 Disponibilidad:</strong>{" "}
                          {region === "ES" && d.live && d.priceDisplay
                            ? `${d.priceDisplay}${d.inStock ? " · ✓ En stock" : ""}`
                            : item.specs.priceRange}
                        </p>
                        <p>
                          <strong>📐 Espacio:</strong>{" "}
                          {item.specs.footprintSpace}
                        </p>
                        <p>
                          <strong>🥩 Porciones:</strong>{" "}
                          {item.specs.servingsCapacity}
                        </p>
                        <p>
                          <strong>🧼 Limpieza:</strong>{" "}
                          {item.specs.cleaningEase}
                        </p>
                      </div>
                    )}
                  </div>
                  <a
                    href={d.url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    onClick={() =>
                      onAmazonClick(item, `vs-${idx + 1}`, d.url)
                    }
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f97316] to-[#c2410c] px-4 py-3 font-display text-xs sm:text-sm font-extrabold text-white shadow hover:brightness-110 transition"
                  >
                    <span>Ver precio hoy en {shortStore}</span>
                    <span aria-hidden>→</span>
                  </a>
                </div>
              );
            })}
          </div>
        )}

        {isLiveES && latestFetchedAt && (
          <p className="mt-4 text-[11px] text-zinc-400 text-center">
            Precios y stock de Amazon.es verificados el {latestFetchedAt}.
            Sujetos a cambios en Amazon.
          </p>
        )}
      </section>
    );
  }

  // 3. INLINE VARIANT (Mid-article high CTR card on 100% of pages)
  if (variant === "inline") {
    const primaryData = resolveProductData(primaryProduct, true);
    return (
      <aside
        aria-label="Producto recomendado en Amazon relacionado con esta guía"
        className="my-8 rounded-3xl border border-orange-300/80 bg-gradient-to-r from-[#fff7ed] via-white to-[#faf8f5] p-5 sm:p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#18181b] px-3 py-0.5 text-[11px] font-extrabold text-orange-300">
            {primaryProduct.badge}
          </span>
          <RegionSwitch />
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5 min-w-0">
            <ProductThumb
              imageUrl={primaryData.imageUrl}
              alt={primaryProduct.title}
              categoryType={primaryProduct.categoryType}
              size="md"
            />
            <div className="min-w-0">
              <h3 className="font-display text-lg sm:text-xl font-extrabold text-zinc-900 leading-snug">
                {primaryProduct.title}
              </h3>
              <LivePriceBlock
                region={region}
                live={primaryData.live}
                priceDisplay={primaryData.priceDisplay}
                listPriceDisplay={primaryData.listPriceDisplay}
                savingsPercentage={primaryData.savingsPercentage}
                inStock={primaryData.inStock}
                isOutOfStock={primaryData.isOutOfStock}
                compact
              />
              <p className="mt-1 text-xs sm:text-sm text-zinc-600">
                {primaryProduct.subtitle}
              </p>
              {primaryProduct.specs && (
                <p className="mt-2 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200/80 rounded-lg px-2.5 py-1.5">
                  🥩 <strong>Capacidad:</strong>{" "}
                  {primaryProduct.specs.servingsCapacity} · 🧼{" "}
                  {primaryProduct.specs.cleaningEase}
                </p>
              )}
            </div>
          </div>

          <div className="shrink-0 sm:w-52">
            <a
              href={primaryData.url}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              onClick={() =>
                onAmazonClick(primaryProduct, "inline-cta", primaryData.url)
              }
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f97316] to-[#c2410c] px-4 py-3 font-display text-xs sm:text-sm font-extrabold text-white shadow hover:brightness-110 transition"
            >
              <span>Ver en {shortStore}</span>
              <span aria-hidden>→</span>
            </a>
          </div>
        </div>
        <OutOfStockAlternatives
          alternatives={primaryData.alternatives}
          posPrefix="inline"
        />
        {isLiveES && latestFetchedAt && (
          <p className="mt-3 text-[10px] text-zinc-500">
            Precio y disponibilidad en Amazon.es actualizados el{" "}
            {latestFetchedAt}.
          </p>
        )}
      </aside>
    );
  }

  // 4. SIDEBAR VARIANT (Desktop sticky widget)
  if (variant === "sidebar") {
    return (
      <div className="rounded-2xl border border-[var(--line)] bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-1 pb-2.5 border-b border-[var(--line)]">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#c2410c]">
            🔥 Top {shortStore}
          </span>
          <div className="inline-flex gap-1 text-[10px] font-bold">
            <button
              type="button"
              onClick={() => changeRegion("US")}
              className={`px-1.5 py-0.5 rounded cursor-pointer ${
                region === "US"
                  ? "bg-orange-500 text-white"
                  : "bg-stone-100 text-zinc-600"
              }`}
            >
              🇺🇸 US
            </button>
            <button
              type="button"
              onClick={() => changeRegion("ES")}
              className={`px-1.5 py-0.5 rounded cursor-pointer ${
                region === "ES"
                  ? "bg-orange-500 text-white"
                  : "bg-stone-100 text-zinc-600"
              }`}
            >
              🇪🇸 ES
            </button>
          </div>
        </div>
        <div className="mt-3 space-y-3">
          {products.slice(0, 2).map((item, i) => {
            const d = resolveProductData(item, i === 0);
            return (
              <div
                key={item.id + i}
                className="rounded-xl bg-[#faf8f5] p-3 border border-stone-200/90"
              >
                <span className="block text-[10px] font-extrabold text-emerald-800">
                  {i === 0 ? "1. Parrilla Recomendada" : "2. Placa / Accesorio"}
                </span>
                <div className="mt-1.5 flex items-start gap-2.5">
                  {d.imageUrl && (
                    <ProductThumb
                      imageUrl={d.imageUrl}
                      alt={item.title}
                      categoryType={item.categoryType}
                      size="sm"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-xs font-extrabold text-zinc-900 line-clamp-2">
                      {item.title}
                    </p>
                    <LivePriceBlock
                      region={region}
                      live={d.live}
                      priceDisplay={d.priceDisplay}
                      listPriceDisplay={d.listPriceDisplay}
                      savingsPercentage={d.savingsPercentage}
                      inStock={d.inStock}
                      isOutOfStock={d.isOutOfStock}
                      compact
                    />
                    {(!d.live || !d.priceDisplay) && item.specs && (
                      <p className="mt-1 text-[11px] text-zinc-600">
                        {item.specs.priceRange}
                      </p>
                    )}
                  </div>
                </div>
                <a
                  href={d.url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  onClick={() =>
                    onAmazonClick(item, `sidebar-${i + 1}`, d.url)
                  }
                  className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-[#18181b] px-3 py-2 text-[11px] font-extrabold text-orange-300 hover:bg-zinc-800 transition"
                >
                  Ver precio en {shortStore} →
                </a>
              </div>
            );
          })}
        </div>
        {isLiveES && latestFetchedAt && (
          <p className="mt-2.5 text-[10px] text-zinc-500">
            Actualizado {latestFetchedAt} (Amazon.es).
          </p>
        )}
      </div>
    );
  }

  // 5. SHOWCASE VARIANT (3-card cross-sell showcase + Tarjetas / Tabla Comparativa toggle)
  return (
    <section
      aria-label="Vitrina de parrillas eléctricas, placas de repuesto, pinzas y termómetros en Amazon"
      className="my-12 rounded-3xl bg-gradient-to-br from-[#09090b] via-[#18181b] to-[#27272a] p-6 sm:p-8 text-white shadow-2xl"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-white/10">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-orange-500/20 border border-orange-400/35 px-3 py-1 text-xs font-extrabold text-orange-300">
            🔥 Selección Completa en {storeName}
          </span>
          <h2 className="mt-2.5 font-display text-2xl sm:text-3xl font-extrabold text-white">
            {sectionTitle}
          </h2>
          <p className="mt-1.5 text-sm text-zinc-300">{sectionSubtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle dark />
          <RegionSwitch />
        </div>
      </div>

      {viewMode === "table" ? (
        <ComparisonTable items={products.slice(0, 3)} dark />
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {products.slice(0, 3).map((prod, idx) => {
            const d = resolveProductData(prod, idx === 0);
            return (
              <div
                key={prod.id + idx}
                className="flex flex-col justify-between rounded-2xl bg-white p-5 text-zinc-900"
              >
                <div>
                  <span className="inline-flex rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-extrabold text-[#c2410c]">
                    {prod.badge}
                  </span>
                  <div className="mt-3">
                    {d.imageUrl ? (
                      <ProductThumb
                        imageUrl={d.imageUrl}
                        alt={prod.title}
                        categoryType={prod.categoryType}
                        size="lg"
                      />
                    ) : (
                      <CategoryIcon type={prod.categoryType} />
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-extrabold leading-snug text-zinc-900">
                    {prod.title}
                  </h3>
                  <LivePriceBlock
                    region={region}
                    live={d.live}
                    priceDisplay={d.priceDisplay}
                    listPriceDisplay={d.listPriceDisplay}
                    savingsPercentage={d.savingsPercentage}
                    inStock={d.inStock}
                    isOutOfStock={d.isOutOfStock}
                  />
                  <p className="mt-1.5 text-xs text-zinc-600 leading-relaxed">
                    {prod.subtitle}
                  </p>

                  {idx === 0 && <VariationSelector />}
                  <OutOfStockAlternatives
                    alternatives={d.alternatives}
                    posPrefix={`showcase-${idx + 1}`}
                  />

                  {prod.specs && (
                    <div className="mt-3 rounded-xl bg-[#faf8f5] border border-stone-200 p-2.5 text-[11px] space-y-1">
                      <p>
                        <strong className="text-orange-800">
                          Disponibilidad:
                        </strong>{" "}
                        {region === "ES" && d.live && d.priceDisplay
                          ? `${d.priceDisplay}${d.inStock ? " · ✓ En stock" : ""}`
                          : prod.specs.priceRange}
                      </p>
                      <p>
                        <strong className="text-slate-800">Espacio:</strong>{" "}
                        {prod.specs.footprintSpace}
                      </p>
                      <p>
                        <strong className="text-emerald-800">Porciones:</strong>{" "}
                        {prod.specs.servingsCapacity}
                      </p>
                      <p>
                        <strong className="text-zinc-900">Limpieza:</strong>{" "}
                        {prod.specs.cleaningEase}
                      </p>
                    </div>
                  )}

                  <ul className="mt-3 space-y-1.5 text-xs text-zinc-700">
                    {prod.features.slice(0, 3).map((f) => (
                      <li key={f} className="flex items-start gap-1.5">
                        <span className="font-extrabold text-emerald-600">
                          ✓
                        </span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={d.url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  onClick={() =>
                    onAmazonClick(prod, `showcase-${idx + 1}`, d.url)
                  }
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#fdba74] via-[#fb923c] to-[#ea580c] px-4 py-3 font-display text-xs sm:text-sm font-extrabold text-zinc-950 shadow hover:brightness-105 transition"
                >
                  <span>Ver precio y stock en {shortStore}</span>
                  <span aria-hidden>→</span>
                </a>
              </div>
            );
          })}
        </div>
      )}

      {isLiveES && latestFetchedAt && (
        <p className="mt-4 text-[11px] text-zinc-300 text-center">
          Precios y disponibilidad de Amazon.es actualizados el{" "}
          {latestFetchedAt}. Sujetos a cambios en cualquier momento en Amazon.
        </p>
      )}

      <p className="mt-3 text-[11px] text-zinc-400 text-center">
        En calidad de Afiliado de Amazon ({AMAZON_TAG_US} en Amazon.com y{" "}
        {AMAZON_TAG_ES} en Amazon.es), ParrillaEnCasa.com obtiene ingresos por
        las compras adscritas que cumplen los requisitos aplicables sin ningún
        costo adicional para ti.
      </p>
    </section>
  );
}
