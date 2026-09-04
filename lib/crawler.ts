import { Readability } from "@mozilla/readability";
import * as cheerio from "cheerio";
import { JSDOM } from "jsdom";
import Parser from "rss-parser";
import { insertCrawledItems, insertCrawlLog, markSourceCrawled, patchSource } from "@/lib/repository";
import { isSupabaseAdminConfigured } from "@/lib/supabase";
import type { CrawledItem, Source, SourceType } from "@/lib/types";

const parser = new Parser();

type CrawlFailureDiagnosis = {
  message: string;
  failureType: string;
  blocked: boolean;
  httpStatus?: number;
  targetUrl: string;
  mitigation: string;
  alternativeCollection: AlternativeCollectionPlan;
  autoRemediation?: AutoRemediationResult;
};

type AlternativeCollectionPlan = {
  recommendedMethod: string;
  candidateUrlPatterns: string[];
  searchQueries: string[];
  reviewPriority: "high" | "medium" | "low";
  reason: string;
};

type AutoRemediationResult = {
  attempted: boolean;
  switched: boolean;
  fromUrl: string;
  toUrl?: string;
  sourceType?: SourceType;
  itemsFound?: number;
  reason: string;
  attempts: Array<{
    url: string;
    sourceType: SourceType;
    status: "success" | "failed";
    error?: string;
  }>;
};

class CrawlHttpError extends Error {
  status: number;
  url: string;

  constructor(status: number, statusText: string, url: string) {
    super(`HTTP ${status}${statusText ? ` ${statusText}` : ""}`);
    this.name = "CrawlHttpError";
    this.status = status;
    this.url = url;
  }
}

function normalizeUrl(url: string) {
  const parsed = new URL(url);
  parsed.hash = "";
  parsed.searchParams.sort();
  return parsed.toString();
}

function detectLanguage(text: string, fallback?: string) {
  if (/[\u3040-\u30ff\u3400-\u9fff]/.test(text)) return "ja";
  return fallback ?? "en";
}

function toDuplicateGroupId(url: string) {
  return normalizeUrl(url).replace(/^https?:\/\//, "").replace(/\/$/, "").toLowerCase();
}

async function extractArticle(url: string) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "StructuralIntelligenceDashboard/0.1 (+contact: admin@example.com)"
    }
  });

  if (!response.ok) throw new CrawlHttpError(response.status, response.statusText, response.url || url);
  const html = await response.text();
  const dom = new JSDOM(html, { url });
  const article = new Readability(dom.window.document).parse();
  const $ = cheerio.load(html);
  const rawText = $("body").text().replace(/\s+/g, " ").trim();

  return {
    raw_html: html.slice(0, 120000),
    raw_text: rawText.slice(0, 60000),
    extracted_text: (article?.textContent || rawText).replace(/\s+/g, " ").trim().slice(0, 60000)
  };
}

function diagnoseCrawlFailure(error: unknown, source: Source): CrawlFailureDiagnosis {
  const message = error instanceof Error ? error.message : "Unknown error";
  const httpStatus = error instanceof CrawlHttpError ? error.status : parseHttpStatus(message);
  const targetUrl = error instanceof CrawlHttpError ? error.url : source.url;
  const failureType = classifyFailure(message, httpStatus);
  const blocked = ["access_denied", "rate_limited", "legal_or_geo_block", "bot_protection"].includes(failureType);

  return {
    message,
    failureType,
    blocked,
    httpStatus,
    targetUrl,
    mitigation: mitigationForFailure(failureType),
    alternativeCollection: alternativeCollectionForFailure(source, failureType, targetUrl)
  };
}

function parseHttpStatus(message: string) {
  const match = message.match(/\b(?:HTTP|status|failed:)\s*(\d{3})\b/i);
  return match ? Number(match[1]) : undefined;
}

function classifyFailure(message: string, status?: number) {
  const normalized = message.toLowerCase();
  if (status === 401 || status === 403) return "access_denied";
  if (status === 429) return "rate_limited";
  if (status === 451) return "legal_or_geo_block";
  if (status === 404 || status === 410) return "not_found";
  if (status && status >= 500) return "server_error";
  if (normalized.includes("cloudflare") || normalized.includes("captcha") || normalized.includes("forbidden")) return "bot_protection";
  if (normalized.includes("timeout") || normalized.includes("timed out")) return "timeout";
  if (normalized.includes("enotfound") || normalized.includes("dns") || normalized.includes("getaddrinfo")) return "dns_error";
  if (normalized.includes("certificate") || normalized.includes("tls") || normalized.includes("ssl")) return "tls_error";
  if (normalized.includes("invalid character") || normalized.includes("non-whitespace before first tag")) return "feed_parse_error";
  return "fetch_error";
}

function mitigationForFailure(failureType: string) {
  const hints: Record<string, string> = {
    access_denied: "公式RSS/API/プレスリリースページへの差し替え、User-Agent連絡先の明記、robots.txtと利用規約の確認を行う。",
    rate_limited: "巡回頻度を下げ、同一ドメインの同時取得を避け、指数バックオフを入れる。",
    legal_or_geo_block: "利用条件を確認し、許可された地域・API・代替公式ページへ切り替える。",
    bot_protection: "HTML直クロールを避け、RSS/API/サイトマップ/公式ニュース一覧に差し替える。",
    not_found: "URL変更の可能性が高いため、公式サイト内のニュース・プレスページを再探索して差し替える。",
    server_error: "一時障害の可能性があるため再試行し、継続する場合は軽量な一覧ページへ差し替える。",
    timeout: "タイムアウトが続く場合は取得対象を軽いページへ変更し、巡回頻度を下げる。",
    dns_error: "ドメイン変更または停止の可能性があるため、公式ドメインを再確認する。",
    tls_error: "証明書や古いTLS設定の可能性があるため、代替の公式ページやHTTPS設定を確認する。",
    feed_parse_error: "RSSではないページをRSS扱いしている可能性があるため、種別をWebsiteに変更するかRSS URLを再探索する。",
    fetch_error: "エラー文を確認し、RSS/API/軽量ニュース一覧への差し替えを検討する。"
  };
  return hints[failureType] ?? hints.fetch_error;
}

function alternativeCollectionForFailure(source: Source, failureType: string, targetUrl: string): AlternativeCollectionPlan {
  const origin = safeOrigin(targetUrl) || safeOrigin(source.url) || source.url.replace(/\/+$/, "");
  const baseQueries = [
    `site:${origin.replace(/^https?:\/\//, "")} ${source.name} news OR press OR release`,
    `${source.name} official RSS feed`,
    `${source.name} sitemap news press release`
  ];
  const commonPatterns = [
    `${origin}/feed`,
    `${origin}/rss`,
    `${origin}/news`,
    `${origin}/press`,
    `${origin}/sitemap.xml`
  ];

  const plans: Record<string, AlternativeCollectionPlan> = {
    access_denied: {
      recommendedMethod: "HTML直取得から、公式RSS/APIまたはプレスリリース一覧の監視へ変更",
      candidateUrlPatterns: commonPatterns,
      searchQueries: baseQueries,
      reviewPriority: "high",
      reason: "401/403は継続クロールで改善しにくく、許可された軽量入口へ変える必要があります。"
    },
    bot_protection: {
      recommendedMethod: "bot対策ページを避け、RSS、サイトマップ、公式API、メール配信アーカイブを監視",
      candidateUrlPatterns: commonPatterns,
      searchQueries: [...baseQueries, `${source.name} API documentation`],
      reviewPriority: "high",
      reason: "Cloudflare/CAPTCHA系は自動取得対象として不安定で、別入口の方が履歴を安定して蓄積できます。"
    },
    rate_limited: {
      recommendedMethod: "頻度をweeklyへ下げ、RSS/APIまたは差分取得へ変更",
      candidateUrlPatterns: commonPatterns,
      searchQueries: baseQueries,
      reviewPriority: "high",
      reason: "429は短時間の反復取得が拒否されているため、頻度と入口の両方を見直します。"
    },
    feed_parse_error: {
      recommendedMethod: "RSS扱いをWebsiteへ変更、または正しいRSS URLを再探索",
      candidateUrlPatterns: [`${origin}/feed`, `${origin}/rss`, `${origin}/atom.xml`, `${origin}/index.xml`],
      searchQueries: [`${source.name} RSS`, `${source.name} Atom feed`, `site:${origin.replace(/^https?:\/\//, "")} rss`],
      reviewPriority: "medium",
      reason: "RSSではないHTMLをRSSとして読んでいる可能性があります。"
    },
    not_found: {
      recommendedMethod: "公式サイト内の現行ニュース/プレスページへURL差し替え",
      candidateUrlPatterns: [`${origin}/news`, `${origin}/press`, `${origin}/media`, `${origin}/updates`],
      searchQueries: [`${source.name} official news`, `${source.name} press release`, `${source.name} newsroom`],
      reviewPriority: "medium",
      reason: "404/410はURL移転の可能性が高く、現行ページの再特定が必要です。"
    },
    timeout: {
      recommendedMethod: "重い詳細ページから、軽量な一覧ページ・RSS・サイトマップへ変更",
      candidateUrlPatterns: commonPatterns,
      searchQueries: baseQueries,
      reviewPriority: "medium",
      reason: "ページ重量や応答遅延が原因なら、軽い入口に変えると成功率が上がります。"
    },
    dns_error: {
      recommendedMethod: "公式ドメインを再確認し、停止中なら上位機関・アーカイブ・SNS公式発表へ変更",
      candidateUrlPatterns: [],
      searchQueries: [`${source.name} official website`, `${source.name} official news`, `${source.name} press release`],
      reviewPriority: "high",
      reason: "ドメイン解決不能はURL自体の失効またはネットワーク到達性の問題です。"
    },
    tls_error: {
      recommendedMethod: "HTTPS到達性を確認し、RSS/API/上位公式ページへ変更",
      candidateUrlPatterns: [`${origin.replace(/^https:/, "http:")}`, `${origin}/news`, `${origin}/feed`],
      searchQueries: baseQueries,
      reviewPriority: "medium",
      reason: "証明書やTLS設定が古い場合、安定クロールに向きません。"
    },
    legal_or_geo_block: {
      recommendedMethod: "利用条件に合う公式API、国際機関ミラー、許可済みデータセットへ変更",
      candidateUrlPatterns: [],
      searchQueries: [`${source.name} API`, `${source.name} data portal`, `${source.name} press release`],
      reviewPriority: "high",
      reason: "451や地域ブロックは回避ではなく、許可された収集経路への変更が必要です。"
    },
    server_error: {
      recommendedMethod: "一時再試行し、連続失敗ならRSS/サイトマップ/別ニュース一覧へ変更",
      candidateUrlPatterns: commonPatterns,
      searchQueries: baseQueries,
      reviewPriority: "low",
      reason: "5xxは一時障害の可能性がありますが、継続する場合は別入口が必要です。"
    },
    fetch_error: {
      recommendedMethod: "RSS/API/軽量一覧ページを再探索し、取得方式を見直し",
      candidateUrlPatterns: commonPatterns,
      searchQueries: baseQueries,
      reviewPriority: "medium",
      reason: "原因が曖昧な失敗は、より構造化された入口に変更すると診断しやすくなります。"
    }
  };

  return plans[failureType] ?? plans.fetch_error;
}

function safeOrigin(url: string) {
  try {
    return new URL(url).origin;
  } catch {
    return "";
  }
}

async function crawlRss(source: Source) {
  const feed = await parser.parseURL(source.url);
  const items = feed.items.slice(0, 12);

  return items.map((item) => {
    const url = normalizeUrl(item.link || source.url);
    const text = [item.title, item.contentSnippet, item.content].filter(Boolean).join("\n");
    return {
      id: crypto.randomUUID(),
      source_id: source.id,
      title: item.title || feed.title || source.name,
      url,
      published_at: item.isoDate,
      crawled_at: new Date().toISOString(),
      author: item.creator,
      language: detectLanguage(text, source.language),
      raw_text: item.contentSnippet || item.content,
      extracted_text: text.slice(0, 60000),
      category: source.category,
      region: source.region,
      tags: [source.category, source.country, source.region].filter(Boolean),
      importance_score: Math.min(100, Math.round(source.reliability_score * 0.8)),
      duplicate_group_id: toDuplicateGroupId(url),
      analysis_status: "pending",
      created_at: new Date().toISOString()
    } satisfies CrawledItem;
  });
}

async function crawlWebsite(source: Source) {
  const url = normalizeUrl(source.url);
  const article = await extractArticle(url);
  return [{
    id: crypto.randomUUID(),
    source_id: source.id,
    title: source.name,
    url,
    crawled_at: new Date().toISOString(),
    language: detectLanguage(article.extracted_text, source.language),
    ...article,
    category: source.category,
    region: source.region,
    tags: [source.category, source.country, source.region].filter(Boolean),
    importance_score: Math.min(100, Math.round(source.reliability_score * 0.75)),
    duplicate_group_id: toDuplicateGroupId(url),
    analysis_status: "pending",
    created_at: new Date().toISOString()
  } satisfies CrawledItem];
}

async function crawlBySourceType(source: Source) {
  return source.source_type === "RSS" || source.url.includes("rss") || source.url.includes("feed")
    ? crawlRss(source)
    : crawlWebsite(source);
}

function sourceWithCollectionRoute(source: Source, url: string, sourceType: SourceType): Source {
  return {
    ...source,
    url,
    source_type: sourceType
  };
}

function inferSourceTypeFromUrl(url: string): SourceType {
  return /(?:feed|rss|atom|index\.xml)(?:\/|\?|#|$)/i.test(url) ? "RSS" : "Website";
}

function buildAutoRemediationCandidates(source: Source, diagnosis: CrawlFailureDiagnosis) {
  const original = normalizeComparableUrl(source.url);
  const sourceOrigin = safeOrigin(source.url);

  return diagnosis.alternativeCollection.candidateUrlPatterns
    .filter((url) => {
      if (!url || normalizeComparableUrl(url) === original) return false;
      const candidateOrigin = safeOrigin(url);
      return sourceOrigin && candidateOrigin === sourceOrigin;
    })
    .slice(0, 5)
    .map((url) => ({
      url,
      sourceType: inferSourceTypeFromUrl(url)
    }));
}

function normalizeComparableUrl(url: string) {
  try {
    return normalizeUrl(url).replace(/\/$/, "");
  } catch {
    return url.replace(/\/$/, "");
  }
}

async function tryAutoRemediateSource(source: Source, diagnosis: CrawlFailureDiagnosis): Promise<{
  remediation: AutoRemediationResult;
  items: CrawledItem[];
  updatedSource?: Source;
}> {
  const candidates = buildAutoRemediationCandidates(source, diagnosis);
  const attempts: AutoRemediationResult["attempts"] = [];

  if (candidates.length === 0) {
    return {
      remediation: {
        attempted: false,
        switched: false,
        fromUrl: source.url,
        reason: "同じ公式ドメイン内で安全に自動試行できる候補がありません。",
        attempts
      },
      items: []
    };
  }

  for (const candidate of candidates) {
    try {
      const candidateSource = sourceWithCollectionRoute(source, candidate.url, candidate.sourceType);
      const items = await crawlBySourceType(candidateSource);
      if (items.length === 0) throw new Error("Alternative source returned 0 items");
      attempts.push({ url: candidate.url, sourceType: candidate.sourceType, status: "success" });
      return {
        remediation: {
          attempted: true,
          switched: true,
          fromUrl: source.url,
          toUrl: candidate.url,
          sourceType: candidate.sourceType,
          itemsFound: items.length,
          reason: "代替候補で取得に成功したため、情報源の取得URLと種別を自動で切り替えました。",
          attempts
        },
        items,
        updatedSource: candidateSource
      };
    } catch (error) {
      attempts.push({
        url: candidate.url,
        sourceType: candidate.sourceType,
        status: "failed",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }

  return {
    remediation: {
      attempted: true,
      switched: false,
      fromUrl: source.url,
      reason: "代替候補を自動試行しましたが、成功した候補がありませんでした。検索クエリで新しい公式入口を探してください。",
      attempts
    },
    items: []
  };
}

function crawlDemo(source: Source) {
  const now = new Date().toISOString();
  return Array.from({ length: 3 }).map((_, index) => {
    const url = normalizeUrl(`${source.url}${source.url.includes("?") ? "&" : "?"}demo_item=${Date.now()}_${index}`);
    return {
      id: crypto.randomUUID(),
      source_id: source.id,
      title: `${source.name}: 構造変化シグナル ${index + 1}`,
      url,
      published_at: now,
      crawled_at: now,
      language: source.language,
      raw_text: "デモモードで生成されたクロール項目です。Supabaseと外部ネットワーク設定後は実データ取得に切り替わります。",
      extracted_text: `${source.category}領域で、${source.region}に関連する制度・市場・技術・社会受容の変化兆候を検出した想定データです。`,
      summary_ja: `${source.name}から、${source.category}領域の変化兆候を検出しました。NSJ事業示唆に接続するためのデモ項目です。`,
      category: source.category,
      region: source.region,
      tags: [source.category, source.country, source.region, "demo"].filter(Boolean),
      importance_score: Math.min(100, Math.round(source.reliability_score * 0.82)),
      duplicate_group_id: toDuplicateGroupId(url),
      analysis_status: "pending",
      created_at: now
    } satisfies CrawledItem;
  });
}

export async function crawlSource(source: Source) {
  const startedAt = new Date().toISOString();
  try {
    const items = !isSupabaseAdminConfigured
      ? crawlDemo(source)
      : await crawlBySourceType(source);
    const saved = await insertCrawledItems(items);
    await markSourceCrawled(source.id);
    await insertCrawlLog({
      id: crypto.randomUUID(),
      source_id: source.id,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
      status: "success",
      items_found: items.length,
      items_saved: saved.length
    });
    return { source: source.name, itemsFound: items.length, itemsSaved: saved.length };
  } catch (error) {
    const diagnosis = diagnoseCrawlFailure(error, source);

    if (isSupabaseAdminConfigured) {
      const { remediation, items, updatedSource } = await tryAutoRemediateSource(source, diagnosis);
      diagnosis.autoRemediation = remediation;

      if (remediation.switched && updatedSource) {
        const saved = await insertCrawledItems(items);
        await patchSource(source.id, {
          url: updatedSource.url,
          source_type: updatedSource.source_type,
          crawl_frequency: diagnosis.failureType === "rate_limited" ? "weekly" : source.crawl_frequency
        });
        await markSourceCrawled(source.id);
        await insertCrawlLog({
          id: crypto.randomUUID(),
          source_id: source.id,
          started_at: startedAt,
          finished_at: new Date().toISOString(),
          status: "partial",
          items_found: items.length,
          items_saved: saved.length,
          error_message: JSON.stringify(diagnosis)
        });
        return {
          source: source.name,
          itemsFound: items.length,
          itemsSaved: saved.length,
          autoRemediated: true,
          switchedTo: updatedSource.url
        };
      }
    }

    await insertCrawlLog({
      id: crypto.randomUUID(),
      source_id: source.id,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
      status: "failed",
      items_found: 0,
      items_saved: 0,
      error_message: JSON.stringify(diagnosis)
    });
    throw error;
  }
}

export function shouldCrawl(source: Source, now = new Date()) {
  if (!source.is_active) return false;
  if (!source.last_crawled_at) return true;

  const elapsed = now.getTime() - new Date(source.last_crawled_at).getTime();
  const hours = elapsed / 1000 / 60 / 60;
  const thresholds = {
    hourly: 1,
    every_6_hours: 6,
    daily: 24,
    weekly: 168
  };
  return hours >= thresholds[source.crawl_frequency];
}
