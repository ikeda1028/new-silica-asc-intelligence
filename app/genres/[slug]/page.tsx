import { Activity, ArrowLeft, ArrowRight, Database, Radio, Search, Target, Zap } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listDashboardItems, listSources } from "@/lib/repository";
import { nsjGenres } from "@/lib/sources-seed";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return nsjGenres.map((genre) => ({ slug: genre.slug }));
}

export default async function GenreDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const genre = nsjGenres.find((entry) => entry.slug === slug);
  if (!genre) notFound();

  const sources = await listSources();
  const dashboardItems = await listDashboardItems(40);
  const relatedSources = sources.filter((source) => matchesGenre(genre, [
    source.name,
    source.url,
    source.category,
    source.country,
    source.region,
    source.language
  ].join(" "))).slice(0, 12);
  const relatedItems = (dashboardItems as any[]).filter((item) => matchesGenre(genre, [
    item.title,
    item.summary_ja,
    item.extracted_text,
    item.category,
    Array.isArray(item.tags) ? item.tags.join(" ") : ""
  ].filter(Boolean).join(" "))).slice(0, 8);
  const activeSources = relatedSources.filter((source) => source.is_active).length;

  return (
    <div className="shell">
      <Header />
      <main className="main">
        <section className="genre-detail-hero card section">
          <Link className="back-link" href="/#asc-genres">
            <ArrowLeft size={16} />
            8ジャンルへ戻る
          </Link>
          <div className="genre-detail-head">
            <div>
              <span>NEW SILICA ASC / INTELLIGENCE GENRE</span>
              <h1>{genre.name}</h1>
              <p>{genre.detail}</p>
            </div>
            <div className="genre-score-panel">
              <span>関連情報源</span>
              <strong>{relatedSources.length}</strong>
              <small>{activeSources} active / {relatedItems.length} signals</small>
            </div>
          </div>
        </section>

        <section className="genre-detail-grid">
          <article className="card section">
            <div className="section-head">
              <div>
                <h2>見るべき問い</h2>
                <p>このジャンルで、最初に調査判断へつなげる問いです。</p>
              </div>
              <Target size={18} />
            </div>
            <div className="genre-question-list">
              {genre.focusQuestions.map((question, index) => (
                <div key={question}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <p>{question}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="card section">
            <div className="section-head">
              <div>
                <h2>観測シグナル</h2>
                <p>動きが出た時に、ASCの導入条件が変わりやすい兆候です。</p>
              </div>
              <Radio size={18} />
            </div>
            <div className="signal-chip-list">
              {genre.watchSignals.map((signal) => <span key={signal}>{signal}</span>)}
            </div>
          </article>
        </section>

        <section className="genre-detail-grid">
          <article className="card section">
            <div className="section-head">
              <div>
                <h2>機会</h2>
                <p>ニューシリカASCが勝ち筋を作れる可能性です。</p>
              </div>
              <Zap size={18} />
            </div>
            <ul className="genre-point-list">
              {genre.opportunities.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </article>

          <article className="card section">
            <div className="section-head">
              <div>
                <h2>リスク</h2>
                <p>導入前に検証しないと、あとで詰まりやすい論点です。</p>
              </div>
              <Database size={18} />
            </div>
            <ul className="genre-point-list risk">
              {genre.risks.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </article>
        </section>

        <section className="card section">
          <div className="section-head">
            <div>
              <h2>関連情報源</h2>
              <p>登録済みソースから、このジャンルに近いものを自動抽出します。少ない場合は情報源管理で追加します。</p>
            </div>
            <Link className="button" href={`/sources?q=${encodeURIComponent(genre.sourceKeywords[0])}`}>
              <Search size={16} />
              情報源で探す
            </Link>
          </div>
          {relatedSources.length === 0 ? (
            <p className="empty-note">まだ直接関連する情報源がありません。下の調査クエリから候補を探して追加してください。</p>
          ) : (
            <div className="genre-source-grid">
              {relatedSources.map((source) => (
                <a href={source.url} target="_blank" rel="noreferrer" key={source.id}>
                  <strong>{source.name}</strong>
                  <span>{source.category} / {source.country} / {source.crawl_frequency}</span>
                  <small>{source.source_type} / 信頼度 {source.reliability_score}</small>
                </a>
              ))}
            </div>
          )}
        </section>

        <section className="genre-detail-grid">
          <article className="card section">
            <div className="section-head">
              <div>
                <h2>取得済みシグナル</h2>
                <p>クロール済みの記事・発表から近いものを表示します。</p>
              </div>
              <Activity size={18} />
            </div>
            <div className="genre-signal-list">
              {relatedItems.length === 0 ? (
                <p className="empty-note">まだ関連シグナルはありません。クロール後にここへ蓄積されます。</p>
              ) : relatedItems.map((item) => (
                <a href={item.url} target="_blank" rel="noreferrer" key={item.id}>
                  <strong>{item.title}</strong>
                  <span>{item.category || "未分類"} / 重要度 {item.importance_score || "-"}</span>
                </a>
              ))}
            </div>
          </article>

          <article className="card section">
            <div className="section-head">
              <div>
                <h2>次の調査</h2>
                <p>このジャンルを深掘りする検索クエリです。</p>
              </div>
              <ArrowRight size={18} />
            </div>
            <div className="genre-query-list">
              {genre.nextResearch.map((query) => (
                <Link href={`/?research=${encodeURIComponent(query)}`} key={query}>
                  <Search size={15} />
                  {query}
                </Link>
              ))}
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}

function Header() {
  return (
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
  );
}

function matchesGenre(genre: (typeof nsjGenres)[number], value: string) {
  const normalized = value.toLowerCase();
  return genre.sourceKeywords.some((keyword) => normalized.includes(keyword.toLowerCase()));
}
