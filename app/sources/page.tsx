import { Activity, AlertTriangle, CheckCircle2, PauseCircle, Plus, Save, Search, ShieldAlert, Shuffle } from "lucide-react";
import Link from "next/link";
import { listCrawlLogs, listSources } from "@/lib/repository";
import { isSupabaseAdminConfigured } from "@/lib/supabase";
import type { CrawlFrequency, CrawlLogWithSource, SourceType } from "@/lib/types";

const sourceTypes: SourceType[] = ["RSS", "Website", "API", "ThinkTank", "Government", "InternationalOrganization", "Academic", "NewsMedia"];
const frequencies: CrawlFrequency[] = ["hourly", "every_6_hours", "daily", "weekly"];
const sourceCategories = ["政策・規制", "市場・産業", "社会・環境", "科学・技術"];
const sourceDescriptions: Record<string, string> = {
  "政策・規制": "化学物質、医療、農業資材、知財、標準化、補助金、公共調達を監視",
  "市場・産業": "医療、農業、環境、水、エネルギー、建築、半導体、競合素材を監視",
  "社会・環境": "循環資源、もみ殻利用、水資源、脱炭素、地域循環、社会受容を監視",
  "科学・技術": "ナノシリカ、バイオシリカ、吸着材、熱制御、DDS、AI材料探索を監視"
};
const pageSize = 100;

export const dynamic = "force-dynamic";

export default async function SourcesPage({ searchParams }: { searchParams?: Promise<{ q?: string; category?: string }> }) {
  const params = await searchParams;
  const query = typeof params?.q === "string" ? params.q.trim() : "";
  const selectedCategory = typeof params?.category === "string" ? params.category : "";
  const sources = await listSources();
  const crawlLogs = await listCrawlLogs(50);
  const failureReviewQueue = buildFailureReviewQueue(crawlLogs).slice(0, 12);
  const totalSources = sources.length;
  const sourceSummary = sourceCategories.map((category) => ({
    category,
    count: sources.filter((source) => source.category === category).length,
    description: sourceDescriptions[category]
  }));
  const normalizedQuery = query.toLowerCase();
  const filteredSources = sources.filter((source) => {
    const matchesCategory = !selectedCategory || source.category === selectedCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    return [
      source.name,
      source.url,
      source.category,
      source.region,
      source.country,
      source.language,
      source.source_type
    ].some((value) => String(value).toLowerCase().includes(normalizedQuery));
  });
  const visibleSources = filteredSources.slice(0, pageSize);

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Link className="brand" href="/">
            <span className="brand-mark"><Activity size={19} /></span>
            <span>ニューシリカASCインテリジェンス</span>
          </Link>
          <nav className="nav">
            <Link href="/">ダッシュボード</Link>
            <Link href="/sources">情報源管理</Link>
            <Link href="/research-history">調査履歴</Link>
          </nav>
        </div>
      </header>

      <main className="main">
        <section className="hero">
          <h1>情報源管理</h1>
          <p>ニューシリカASCの用途探索、規制対応、共同研究、導入先発見に使う情報源を管理します。</p>
        </section>

        <section className="card section crawl-status-card">
          <div className="section-head">
            <div>
              <h2>自動クロール設定</h2>
              <p>Vercel Cronで毎日03:00（日本時間）に `/api/cron/crawl` を自動実行します。</p>
            </div>
            <span className={`status-pill ${isSupabaseAdminConfigured ? "success" : "warning"}`}>
              {isSupabaseAdminConfigured ? "DB永続化 有効" : "DB永続化 未設定"}
            </span>
          </div>
          {!isSupabaseAdminConfigured && (
            <p className="source-limit-note">
              本番環境に `NEXT_PUBLIC_SUPABASE_URL` と `SUPABASE_SERVICE_ROLE_KEY` が揃っていないため、クロールはデモメモリ実行になり、履歴や取得結果が永続保存されません。
            </p>
          )}
        </section>

        <section className="card section failure-review-section">
          <div className="section-head">
            <div>
              <h2>接続失敗の変更検討</h2>
              <p>失敗した情報源は、同じ公式ドメイン内のRSS、サイトマップ、ニュース一覧などを自動試行します。成功したものは自動で切り替え、未解決だけをここに残します。</p>
            </div>
            <span className="pill">{failureReviewQueue.length} candidates</span>
          </div>
          {failureReviewQueue.length === 0 ? (
            <p className="empty-note">変更検討が必要な失敗ログはまだありません。自動切替できない失敗が蓄積されると、ここに代替収集案が出ます。</p>
          ) : (
            <div className="failure-review-grid">
              {failureReviewQueue.map((item) => (
                <article className={`failure-review-card priority-${item.priority}`} key={item.sourceId}>
                  <div className="failure-review-top">
                    <span className="status-pill warning"><Shuffle size={14} />変更検討</span>
                    <strong>{item.failures}回失敗</strong>
                  </div>
                  <h3>{item.sourceName}</h3>
                  <p>{item.reason}</p>
                  <dl>
                    <div>
                      <dt>現在</dt>
                      <dd>{item.currentMethod}</dd>
                    </div>
                    <div>
                      <dt>推奨</dt>
                      <dd>{item.recommendedMethod}</dd>
                    </div>
                    <div>
                      <dt>優先度</dt>
                      <dd>{priorityLabel(item.priority)}</dd>
                    </div>
                  </dl>
                  <div className="alternative-block">
                    <span>代替URL候補</span>
                    {item.candidateUrlPatterns.length > 0 ? (
                      item.candidateUrlPatterns.slice(0, 3).map((url) => <code key={url}>{url}</code>)
                    ) : (
                      <small>URL候補なし。検索クエリで公式入口を再特定。</small>
                    )}
                  </div>
                  <div className="alternative-block">
                    <span>探索クエリ</span>
                    {item.searchQueries.slice(0, 2).map((searchQuery) => <code key={searchQuery}>{searchQuery}</code>)}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="grid">
          <div className="card section">
            <div className="section-head">
              <div>
                <h2>登録済み情報源</h2>
                <p>検索とカテゴリで絞り込み、最大100件だけを表示します。ASCのどの力学が厚く監視できているかを確認できます。</p>
              </div>
              <span className="pill">{totalSources} sources</span>
            </div>
            <div className="source-summary-grid">
              {sourceSummary.map(({ category, count, description }) => (
                <article key={category}>
                  <span>{category}</span>
                  <strong>{count}</strong>
                  <small>{description}</small>
                </article>
              ))}
            </div>
            <form className="source-filter-form" action="/sources" method="get">
              <div className="field wide">
                <label htmlFor="q">検索</label>
                <input id="q" name="q" type="search" defaultValue={query} placeholder="素材名、用途、機関名、地域、URLで検索" />
              </div>
              <div className="field">
                <label htmlFor="category">カテゴリ</label>
                <select id="category" name="category" defaultValue={selectedCategory}>
                  <option value="">すべて</option>
                  {sourceCategories.map((category) => <option value={category} key={category}>{category}</option>)}
                </select>
              </div>
              <button className="button primary" type="submit">
                <Search size={16} />
                絞り込み
              </button>
              <Link className="button" href="/sources">リセット</Link>
            </form>
            <p className="source-limit-note">表示中: {visibleSources.length} / 該当 {filteredSources.length} 件</p>
            <table className="source-table">
              <thead>
                <tr>
                  <th>名称</th>
                  <th>領域</th>
                  <th>地域</th>
                  <th>頻度</th>
                  <th>信頼度</th>
                  <th>状態</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {visibleSources.map((source) => (
                  <tr key={source.id}>
                    <td><a href={source.url} target="_blank" rel="noreferrer">{source.name}</a></td>
                    <td>{source.category}</td>
                    <td>{source.region}</td>
                    <td>{source.crawl_frequency}</td>
                    <td>{source.reliability_score}</td>
                    <td>{source.is_active ? "稼働中" : "停止中"}</td>
                    <td>
                      <form action={`/api/sources/${source.id}`} method="post">
                        <input type="hidden" name="is_active" value={source.is_active ? "false" : "true"} />
                        <button className="button" type="submit" title="稼働状態を切り替え">
                          <PauseCircle size={15} />
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card section">
            <div className="section-head">
              <h2>新規登録</h2>
              <Plus size={18} />
            </div>
            <form className="form-grid" action="/api/sources" method="post">
              <Field label="名称" name="name" className="wide" required />
              <Field label="URL" name="url" className="wide" required />
              <Select label="種別" name="source_type" options={sourceTypes} />
              <Field label="国" name="country" required />
              <Field label="地域" name="region" required />
              <Field label="言語" name="language" defaultValue="en" required />
              <Field label="カテゴリ" name="category" defaultValue="科学・技術" required />
              <Field label="信頼度" name="reliability_score" type="number" defaultValue="80" required />
              <Select label="巡回頻度" name="crawl_frequency" options={frequencies} />
              <button className="button primary wide" type="submit">
                <Save size={16} />
                保存
              </button>
            </form>
          </div>
        </section>

        <section className="card section crawl-history-section">
          <div className="section-head">
            <div>
              <h2>クロール履歴とブロック診断</h2>
              <p>取得成功、取得失敗、アクセス拒否・レート制限などの弾かれ疑いを残し、次に打つ対策を判断します。</p>
            </div>
            <span className="pill">{crawlLogs.length} logs</span>
          </div>
          {crawlLogs.length === 0 ? (
            <p className="empty-note">まだクロール履歴はありません。手動クロールまたはcron実行後に、ここへ結果が蓄積されます。</p>
          ) : (
            <table className="source-table crawl-history-table">
              <thead>
                <tr>
                  <th>時刻</th>
                  <th>情報源</th>
                  <th>状態</th>
                  <th>弾かれ判定</th>
                  <th>詳細</th>
                  <th>対策案</th>
                </tr>
              </thead>
              <tbody>
                {crawlLogs.map((log) => {
                  const diagnosis = parseCrawlDiagnosis(log);
                  return (
                    <tr key={log.id}>
                      <td>{formatDateTime(log.started_at)}</td>
                      <td>
                        {log.sources?.url ? (
                          <a href={log.sources.url} target="_blank" rel="noreferrer">{log.sources.name}</a>
                        ) : (
                          log.source_id
                        )}
                        <small>{log.sources ? `${log.sources.category} / ${log.sources.country}` : "source未取得"}</small>
                      </td>
                      <td>{renderStatus(log)}</td>
                      <td>{renderBlockedState(diagnosis.blocked, log.status)}</td>
                      <td>
                        <strong>{diagnosis.label}</strong>
                        <small>{diagnosis.detail}</small>
                      </td>
                      <td>{diagnosis.mitigation}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
}

type CrawlDiagnosisView = {
  label: string;
  detail: string;
  blocked: boolean;
  mitigation: string;
  alternativeCollection?: {
    recommendedMethod?: string;
    candidateUrlPatterns?: string[];
    searchQueries?: string[];
    reviewPriority?: "high" | "medium" | "low";
    reason?: string;
  };
  autoRemediation?: {
    attempted?: boolean;
    switched?: boolean;
    fromUrl?: string;
    toUrl?: string;
    sourceType?: string;
    itemsFound?: number;
    reason?: string;
  };
};

type FailureReviewItem = {
  sourceId: string;
  sourceName: string;
  failures: number;
  priority: "high" | "medium" | "low";
  currentMethod: string;
  recommendedMethod: string;
  reason: string;
  candidateUrlPatterns: string[];
  searchQueries: string[];
};

function parseCrawlDiagnosis(log: CrawlLogWithSource): CrawlDiagnosisView {
  if (log.status === "success") {
    return {
      label: "取得成功",
      detail: `${log.items_found}件検出 / ${log.items_saved}件保存`,
      blocked: false,
      mitigation: "現状維持。保存0件が続く場合は重複または一覧ページの構造を確認する。"
    };
  }

  if (!log.error_message) {
    return {
      label: "失敗詳細なし",
      detail: "エラー本文が保存されていません。",
      blocked: false,
      mitigation: "再クロールして診断情報を蓄積する。"
    };
  }

  try {
    const parsed = JSON.parse(log.error_message) as Partial<{
      message: string;
      failureType: string;
      blocked: boolean;
      httpStatus: number;
      targetUrl: string;
      mitigation: string;
      alternativeCollection: CrawlDiagnosisView["alternativeCollection"];
      autoRemediation: CrawlDiagnosisView["autoRemediation"];
    }>;
    const labelParts = [
      parsed.failureType ? failureTypeLabel(parsed.failureType) : "取得失敗",
      parsed.httpStatus ? `HTTP ${parsed.httpStatus}` : ""
    ].filter(Boolean);
    if (parsed.autoRemediation?.switched) labelParts.unshift("自動切替済み");

    return {
      label: labelParts.join(" / "),
      detail: [parsed.message, parsed.targetUrl].filter(Boolean).join(" - "),
      blocked: Boolean(parsed.blocked),
      mitigation: parsed.autoRemediation?.switched && parsed.autoRemediation.toUrl
        ? `自動切替済み: ${parsed.autoRemediation.toUrl}`
        : parsed.mitigation || "エラー文を確認し、公式RSS/API/軽量ページへの差し替えを検討する。",
      alternativeCollection: parsed.alternativeCollection,
      autoRemediation: parsed.autoRemediation
    };
  } catch {
    return {
      label: "取得失敗",
      detail: log.error_message,
      blocked: /403|401|429|451|forbidden|rate/i.test(log.error_message),
      mitigation: "HTTPステータスと公式サイト構造を確認し、RSS/API/プレス一覧への差し替えを検討する。"
    };
  }
}

function buildFailureReviewQueue(logs: CrawlLogWithSource[]): FailureReviewItem[] {
  const failedLogs = logs.filter((log) => {
    if (log.status === "success") return false;
    return !parseCrawlDiagnosis(log).autoRemediation?.switched;
  });
  const bySource = new Map<string, FailureReviewItem>();

  for (const log of failedLogs) {
    const diagnosis = parseCrawlDiagnosis(log);
    const source = log.sources;
    const fallbackPlan = buildFallbackAlternativePlan(log, diagnosis);
    const plan = diagnosis.alternativeCollection ?? fallbackPlan;
    const existing = bySource.get(log.source_id);
    const nextPriority = maxPriority(existing?.priority, plan.reviewPriority ?? fallbackPlan.reviewPriority);

    bySource.set(log.source_id, {
      sourceId: log.source_id,
      sourceName: source?.name ?? log.source_id,
      failures: (existing?.failures ?? 0) + 1,
      priority: nextPriority,
      currentMethod: `${source?.source_type ?? "Unknown"} / ${source?.crawl_frequency ?? "unknown"}`,
      recommendedMethod: plan.recommendedMethod ?? fallbackPlan.recommendedMethod,
      reason: plan.reason ?? fallbackPlan.reason,
      candidateUrlPatterns: uniqueList([...(existing?.candidateUrlPatterns ?? []), ...(plan.candidateUrlPatterns ?? [])]).slice(0, 5),
      searchQueries: uniqueList([...(existing?.searchQueries ?? []), ...(plan.searchQueries ?? [])]).slice(0, 5)
    });
  }

  return Array.from(bySource.values()).sort((a, b) => {
    const priorityDiff = priorityWeight(b.priority) - priorityWeight(a.priority);
    if (priorityDiff !== 0) return priorityDiff;
    return b.failures - a.failures;
  });
}

function buildFallbackAlternativePlan(log: CrawlLogWithSource, diagnosis: CrawlDiagnosisView) {
  const url = log.sources?.url ?? "";
  const origin = safeOrigin(url);
  const domain = origin.replace(/^https?:\/\//, "");
  const sourceName = log.sources?.name ?? "対象情報源";
  const candidateUrlPatterns = origin ? [`${origin}/feed`, `${origin}/rss`, `${origin}/news`, `${origin}/press`, `${origin}/sitemap.xml`] : [];
  const searchQueries = [
    domain ? `site:${domain} ${sourceName} news OR press OR release` : `${sourceName} official news`,
    `${sourceName} official RSS feed`,
    `${sourceName} sitemap news press release`
  ];

  return {
    recommendedMethod: diagnosis.blocked
      ? "HTML直取得をやめ、公式RSS/API/サイトマップ/プレス一覧へ切り替え"
      : "軽量な公式一覧、RSS、APIの順で代替入口を再探索",
    candidateUrlPatterns,
    searchQueries,
    reviewPriority: diagnosis.blocked ? "high" as const : "medium" as const,
    reason: diagnosis.blocked
      ? "アクセス拒否やbot対策の疑いがあり、同じURLを繰り返すより許可された入口に変える方が安定します。"
      : "失敗が続く場合は、現在URLの構造がクロールに向いていない可能性があります。"
  };
}

function maxPriority(left: FailureReviewItem["priority"] | undefined, right: FailureReviewItem["priority"]) {
  if (!left) return right;
  return priorityWeight(left) >= priorityWeight(right) ? left : right;
}

function priorityWeight(priority: FailureReviewItem["priority"]) {
  return { high: 3, medium: 2, low: 1 }[priority];
}

function priorityLabel(priority: FailureReviewItem["priority"]) {
  return { high: "高", medium: "中", low: "低" }[priority];
}

function uniqueList(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)));
}

function safeOrigin(url: string) {
  try {
    return new URL(url).origin;
  } catch {
    return "";
  }
}

function failureTypeLabel(type: string) {
  const labels: Record<string, string> = {
    access_denied: "アクセス拒否",
    rate_limited: "レート制限",
    legal_or_geo_block: "法務・地域ブロック",
    bot_protection: "bot対策",
    not_found: "URL不明",
    server_error: "サーバー障害",
    timeout: "タイムアウト",
    dns_error: "DNSエラー",
    tls_error: "TLSエラー",
    feed_parse_error: "RSS解析失敗",
    fetch_error: "取得失敗"
  };
  return labels[type] ?? type;
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("ja-JP", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function renderStatus(log: CrawlLogWithSource) {
  if (log.status === "success") {
    return <span className="status-pill success"><CheckCircle2 size={14} />成功</span>;
  }
  if (log.status === "partial") {
    return <span className="status-pill warning"><AlertTriangle size={14} />一部</span>;
  }
  return <span className="status-pill danger"><AlertTriangle size={14} />失敗</span>;
}

function renderBlockedState(blocked: boolean, status: CrawlLogWithSource["status"]) {
  if (blocked) return <span className="status-pill danger"><ShieldAlert size={14} />弾かれ疑い</span>;
  if (status === "success") return <span className="status-pill success">問題なし</span>;
  return <span className="status-pill warning">要確認</span>;
}

function Field(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string }) {
  const { label, className, ...inputProps } = props;
  return (
    <div className={`field ${className || ""}`}>
      <label htmlFor={inputProps.name}>{label}</label>
      <input id={inputProps.name} {...inputProps} />
    </div>
  );
}

function Select({ label, name, options }: { label: string; name: string; options: string[] }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <select id={name} name={name}>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </div>
  );
}
