// @ts-nocheck
import type { CrawlFrequency, Source, SourceType } from "@/lib/types";

const now = new Date().toISOString();

type SourceSeed = [
  name: string,
  source_type: SourceType,
  url: string,
  country: string,
  region: string,
  language: string,
  category: string,
  reliability_score: number,
  crawl_frequency: CrawlFrequency
];

export const nsjGenres = [
  {
    slug: "healthcare",
    name: "医療・ヘルスケア",
    thesis: "シリカの安全性、DDS、再生医療、診断材料、ウェルビーイング素材への応用可能性を見る",
    detail: "医療・ヘルスケアでは、ニューシリカASCが人体接触、診断支援、薬物送達、創傷ケア、ウェルビーイング素材のどこに入れるかを読みます。最初に安全性と規制の入口を見て、次に共同研究先、素材仕様、臨床・非臨床評価の要件を確認します。",
    focusQuestions: ["医療機器・材料として許認可の入口はどこか", "安全性・生体適合性で追加試験が必要な点は何か", "大学病院、医療機器メーカー、ウェルビーイング企業のどこが導入候補か"],
    watchSignals: ["医療機器材料の規制更新", "DDS・バイオマテリアル論文", "診断材料・再生医療の共同研究発表", "PMDA/FDA/EU MDR関連ニュース"],
    sourceKeywords: ["health", "medical", "medicine", "device", "pmda", "fda", "mhlw", "diagnostic", "wellbeing"],
    opportunities: ["高純度・粒径制御を生かした機能材料", "医療外のウェルビーイング用途からの段階導入", "大学・病院との安全性評価プロジェクト"],
    risks: ["医療用途は承認期間が長い", "安全性データ不足が導入障壁になる", "効能表現が薬機法上の制約を受ける"],
    nextResearch: ["ニューシリカASC 生体適合性", "silica DDS medical device regulation", "PMDA シリカ 医療機器 材料"]
  },
  {
    slug: "agriculture-food",
    name: "農業・食料",
    thesis: "もみ殻由来素材、土壌改良、肥料、食品包装、農業廃棄物の価値化を見る",
    detail: "農業・食料では、もみ殻由来という原料ストーリーと、土壌改良、肥料担体、鮮度保持、食品包装、農業廃棄物の価値化を結びます。地域循環と農業収益改善の両方から、導入先を探します。",
    focusQuestions: ["土壌改良材・肥料資材として登録や規格は何が必要か", "もみ殻の地域調達と精製コストは成立するか", "農業法人、JA、食品包装企業のどこに実証余地があるか"],
    watchSignals: ["肥料・土壌改良資材の制度変更", "農業廃棄物利用の補助金", "食品包装の脱プラ・鮮度保持技術", "スマート農業と資材最適化"],
    sourceKeywords: ["agriculture", "food", "fao", "maff", "naro", "fertilizer", "soil", "packaging", "rice husk"],
    opportunities: ["地域循環型素材として自治体連携しやすい", "肥料・土壌改良と脱プラ包装の複数入口を持てる", "もみ殻処理課題を価値化できる"],
    risks: ["農業資材は価格感度が高い", "効果検証に季節と圃場差が影響する", "既存資材との差別化が曖昧になる"],
    nextResearch: ["もみ殻 シリカ 土壌改良", "rice husk silica fertilizer", "農業廃棄物 価値化 補助金"]
  },
  {
    slug: "environment-water",
    name: "環境・水",
    thesis: "水処理、吸着、マイクロプラスチック、循環資源、脱炭素素材としての需要を見る",
    detail: "環境・水では、吸着材、水処理、マイクロプラスチック、重金属、PFAS、循環資源、脱炭素素材としての需要を追います。社会課題の強さが導入圧力になりやすい領域です。",
    focusQuestions: ["どの汚染物質に対して吸着性能を証明できるか", "自治体・水処理会社・環境装置企業の導入ルートはどこか", "循環資源や脱炭素素材として定量評価できるか"],
    watchSignals: ["PFAS・水質規制", "マイクロプラスチック対策", "水処理膜・吸着材の新技術", "循環経済と脱炭素調達"],
    sourceKeywords: ["environment", "water", "unep", "unwater", "pfas", "microplastic", "circular", "adsorption"],
    opportunities: ["社会課題の説明力が高い", "自治体・インフラ企業と接続しやすい", "吸着性能を示せれば用途が広がる"],
    risks: ["汚染物質ごとの性能評価が必要", "水処理は実証現場の条件差が大きい", "競合吸着材との比較が厳しい"],
    nextResearch: ["silica adsorption PFAS", "水処理 シリカ 吸着材", "microplastic removal silica"]
  },
  {
    slug: "energy",
    name: "エネルギー",
    thesis: "蓄電池、断熱、触媒、太陽光、次世代エネルギー部材への接続を見る",
    detail: "エネルギーでは、蓄電池、断熱、触媒、太陽光、熱マネジメント、次世代エネルギー部材への接続を見ます。性能だけでなく、量産、耐久性、調達安定性が判断軸になります。",
    focusQuestions: ["電池・触媒・断熱のどの機能で差別化できるか", "量産時の粒径・純度・コストは要求を満たせるか", "エネルギー企業や部材メーカーとの共同評価先はどこか"],
    watchSignals: ["蓄電池材料の新規採用", "断熱・熱制御素材の需要", "太陽光・水素・触媒関連政策", "エネルギー部材のサプライチェーン再編"],
    sourceKeywords: ["energy", "battery", "storage", "pv", "solar", "catalyst", "thermal", "iea"],
    opportunities: ["熱制御・断熱で省エネ需要に乗れる", "次世代電池・触媒の研究テーマに接続できる", "低炭素素材として調達評価に入りやすい"],
    risks: ["部材採用まで評価期間が長い", "電池材料は品質ばらつき許容が小さい", "既存サプライヤーの壁が厚い"],
    nextResearch: ["silica battery separator additive", "silica thermal insulation energy", "rice husk silica catalyst"]
  },
  {
    slug: "construction-infrastructure",
    name: "建築・インフラ",
    thesis: "高機能コンクリート、断熱、耐火、軽量材、都市インフラ更新の需要を見る",
    detail: "建築・インフラでは、高機能コンクリート、断熱、耐火、軽量材、都市インフラ更新、公共調達の動きを読みます。大量利用の可能性がある一方、規格・実績・施工性が鍵になります。",
    focusQuestions: ["コンクリート混和材、断熱材、耐火材のどこに入るか", "JIS・建築基準・公共調達で必要な証明は何か", "ゼネコン、建材メーカー、自治体との実証可能性はあるか"],
    watchSignals: ["低炭素コンクリート", "建築断熱基準", "インフラ更新予算", "耐火・軽量材料の新規採用"],
    sourceKeywords: ["construction", "infrastructure", "cement", "concrete", "building", "insulation", "metI", "mlit"],
    opportunities: ["大量用途として市場規模が大きい", "低炭素・循環資源の説明と相性が良い", "自治体実証から公共調達へ進めやすい"],
    risks: ["建材規格と長期耐久試験が必要", "単価競争が強い", "施工現場で扱いやすい形にする必要がある"],
    nextResearch: ["rice husk silica concrete", "低炭素 コンクリート シリカ", "建築 断熱 シリカ 材料"]
  },
  {
    slug: "ai-semiconductor",
    name: "AI・半導体",
    thesis: "半導体材料、熱制御、精密材料、AIによる材料探索と製造最適化を見る",
    detail: "AI・半導体では、半導体材料、熱制御、精密粒子、CMP、封止材、AI材料探索、製造最適化の接点を見ます。高付加価値化しやすい一方、品質保証の水準が非常に高い領域です。",
    focusQuestions: ["半導体用途に必要な純度・粒径・金属不純物水準は何か", "AI材料探索でASCの最適化余地はどこにあるか", "半導体材料企業、装置企業、研究機関の接続先はどこか"],
    watchSignals: ["先端パッケージ・熱制御材料", "CMP・封止材・絶縁材料", "AI材料探索プラットフォーム", "半導体サプライチェーン政策"],
    sourceKeywords: ["semiconductor", "ai", "materials", "thermal", "nims", "aist", "mit", "stanford", "chip"],
    opportunities: ["少量高付加価値用途を狙える", "AI探索で用途最適化を高速化できる", "国内半導体政策と接続しやすい"],
    risks: ["品質規格が最も厳しい", "顧客評価に時間がかかる", "情報公開が少なく営業探索が難しい"],
    nextResearch: ["high purity silica semiconductor thermal", "AI materials discovery silica", "CMP silica particle purity"]
  },
  {
    slug: "ip-standardization",
    name: "知財・標準化",
    thesis: "149件規模の特許候補、標準化、規制適合、参入障壁の形成を見る",
    detail: "知財・標準化では、149件規模の知財候補を、用途、製法、粒径制御、表面処理、品質保証、標準化、規制適合の観点で整理します。事業防衛と提携交渉力を作る領域です。",
    focusQuestions: ["用途特許・製法特許・品質規格のどこで守るか", "どの用途を先に出願・秘匿・共同研究にするか", "標準化や認証を先に押さえるべき分野はどこか"],
    watchSignals: ["WIPO/JPO特許公開", "ISO/JIS/ASTM標準化", "化学物質・材料規制", "競合素材の特許出願"],
    sourceKeywords: ["patent", "wipo", "jpo", "standard", "iso", "jis", "regulation", "ip"],
    opportunities: ["用途別の参入障壁を作れる", "共同研究先との権利設計に使える", "標準化で市場形成側に回れる"],
    risks: ["広すぎる出願は実施可能性が弱くなる", "共同研究で権利帰属が複雑化する", "既存特許との抵触確認が必要"],
    nextResearch: ["rice husk silica patent", "WIPO silica rice husk application", "シリカ 標準化 JIS ISO"]
  },
  {
    slug: "research-adoption",
    name: "研究連携・導入",
    thesis: "大学、研究機関、企業、政府機関との共同研究と導入相談の増減を見る",
    detail: "研究連携・導入では、大学、研究機関、企業、政府機関、自治体との共同研究、実証、導入相談、補助金、展示会、PoCの増減を追います。技術の社会実装速度を直接左右するジャンルです。",
    focusQuestions: ["最初の共同研究先は大学、企業、自治体のどこがよいか", "用途ごとにPoCの成功条件をどう置くか", "補助金・展示会・公共実証をどう使うか"],
    watchSignals: ["大学・研究機関の材料研究発表", "企業との共同研究リリース", "補助金・実証事業公募", "展示会・導入事例"],
    sourceKeywords: ["research", "university", "collaboration", "grant", "demo", "pilot", "jst", "nedo", "aist", "nims"],
    opportunities: ["実証先を束ねることで用途探索が進む", "補助金で初期評価コストを下げられる", "共同研究発表が信用形成になる"],
    risks: ["PoCだけ増えて事業化に進まない", "研究目的と営業目的がずれる", "導入先の意思決定者が曖昧になる"],
    nextResearch: ["ニューシリカASC 共同研究", "rice husk silica university collaboration", "NEDO 素材 実証 公募"]
  }
];

const sourceSeeds: SourceSeed[] = [
  ["経済産業省 素材・製造政策", "Government", "https://www.meti.go.jp/press/", "JP", "Asia", "ja", "政策・規制", 94, "daily"],
  ["NEDO ニュースリリース", "Government", "https://www.nedo.go.jp/news/press/index.html", "JP", "Asia", "ja", "政策・規制", 92, "daily"],
  ["環境省 報道発表", "Government", "https://www.env.go.jp/press/", "JP", "Asia", "ja", "政策・規制", 92, "daily"],
  ["農林水産省 報道発表", "Government", "https://www.maff.go.jp/j/press/", "JP", "Asia", "ja", "政策・規制", 91, "daily"],
  ["厚生労働省 医薬品・医療機器", "Government", "https://www.mhlw.go.jp/stf/houdou/index.html", "JP", "Asia", "ja", "政策・規制", 90, "daily"],
  ["PMDA 医療機器・医薬品情報", "Government", "https://www.pmda.go.jp/", "JP", "Asia", "ja", "政策・規制", 90, "weekly"],
  ["特許庁 ニュース", "Government", "https://www.jpo.go.jp/news/", "JP", "Asia", "ja", "政策・規制", 91, "weekly"],
  ["WIPO News", "InternationalOrganization", "https://www.wipo.int/pressroom/en/", "Global", "Global", "en", "政策・規制", 90, "weekly"],
  ["OECD Environment", "InternationalOrganization", "https://www.oecd.org/environment/publicationsdocuments/newsrelease/rss.xml", "Global", "Global", "en", "政策・規制", 88, "weekly"],
  ["European Chemicals Agency", "Government", "https://echa.europa.eu/news-and-events/news-alerts", "EU", "Europe", "en", "政策・規制", 88, "weekly"],
  ["EPA Chemicals and Toxics", "Government", "https://www.epa.gov/newsreleases", "US", "North America", "en", "政策・規制", 87, "daily"],
  ["FDA Medical Devices News", "Government", "https://www.fda.gov/medical-devices/news-events-medical-devices", "US", "North America", "en", "政策・規制", 87, "weekly"],

  ["World Bank Agriculture", "InternationalOrganization", "https://www.worldbank.org/en/topic/agriculture/rss", "Global", "Global", "en", "市場・産業", 89, "weekly"],
  ["FAO News", "InternationalOrganization", "https://www.fao.org/newsroom/en", "Global", "Global", "en", "市場・産業", 89, "weekly"],
  ["IEA News", "InternationalOrganization", "https://www.iea.org/news", "Global", "Global", "en", "市場・産業", 88, "daily"],
  ["UNIDO News", "InternationalOrganization", "https://www.unido.org/news", "Global", "Global", "en", "市場・産業", 87, "weekly"],
  ["JETRO ビジネス短信", "Government", "https://www.jetro.go.jp/biznews/", "JP", "Global", "ja", "市場・産業", 88, "daily"],
  ["日本取引所グループ ニュース", "NewsMedia", "https://www.jpx.co.jp/news/", "JP", "Asia", "ja", "市場・産業", 84, "daily"],
  ["Chemical & Engineering News", "NewsMedia", "https://cen.acs.org/rss.html", "US", "Global", "en", "市場・産業", 84, "daily"],
  ["Materials Today News", "NewsMedia", "https://www.materialstoday.com/news/", "Global", "Global", "en", "市場・産業", 84, "weekly"],
  ["Global Cement News", "NewsMedia", "https://www.globalcement.com/news", "Global", "Global", "en", "市場・産業", 82, "weekly"],
  ["PV Magazine", "NewsMedia", "https://www.pv-magazine.com/news/", "Global", "Global", "en", "市場・産業", 82, "daily"],
  ["Battery News", "NewsMedia", "https://www.energy-storage.news/", "Global", "Global", "en", "市場・産業", 82, "daily"],
  ["AgFunder News", "NewsMedia", "https://agfundernews.com/", "Global", "Global", "en", "市場・産業", 81, "daily"],

  ["UNEP News", "InternationalOrganization", "https://www.unep.org/news-and-stories", "Global", "Global", "en", "社会・環境", 90, "daily"],
  ["UN Water News", "InternationalOrganization", "https://www.unwater.org/news", "Global", "Global", "en", "社会・環境", 88, "weekly"],
  ["IPCC News", "InternationalOrganization", "https://www.ipcc.ch/news/", "Global", "Global", "en", "社会・環境", 90, "weekly"],
  ["Our World in Data", "Academic", "https://ourworldindata.org/atom.xml", "Global", "Global", "en", "社会・環境", 89, "daily"],
  ["Ellen MacArthur Foundation", "ThinkTank", "https://www.ellenmacarthurfoundation.org/news", "Global", "Global", "en", "社会・環境", 84, "weekly"],
  ["World Resources Institute", "ThinkTank", "https://www.wri.org/news", "Global", "Global", "en", "社会・環境", 86, "daily"],
  ["Carbon Brief", "NewsMedia", "https://www.carbonbrief.org/feed/", "UK", "Global", "en", "社会・環境", 84, "daily"],
  ["Nature Sustainability", "Academic", "https://www.nature.com/natsustain/", "Global", "Global", "en", "社会・環境", 87, "weekly"],
  ["ScienceDaily Materials Science", "NewsMedia", "https://www.sciencedaily.com/rss/matter_energy/materials_science.xml", "US", "Global", "en", "社会・環境", 82, "daily"],
  ["農研機構 ニュース", "Academic", "https://www.naro.go.jp/publicity_report/press/", "JP", "Asia", "ja", "社会・環境", 86, "weekly"],

  ["Nature Materials", "Academic", "https://www.nature.com/nmat/", "Global", "Global", "en", "科学・技術", 91, "weekly"],
  ["Nature Nanotechnology", "Academic", "https://www.nature.com/nnano/", "Global", "Global", "en", "科学・技術", 91, "weekly"],
  ["ACS Nano", "Academic", "https://pubs.acs.org/journal/ancac3", "US", "Global", "en", "科学・技術", 90, "weekly"],
  ["Advanced Materials", "Academic", "https://advanced.onlinelibrary.wiley.com/journal/15214095", "Global", "Global", "en", "科学・技術", 90, "weekly"],
  ["Science Advances", "Academic", "https://www.science.org/journal/sciadv", "Global", "Global", "en", "科学・技術", 89, "weekly"],
  ["arXiv Materials Science", "Academic", "https://arxiv.org/list/cond-mat.mtrl-sci/recent", "Global", "Global", "en", "科学・技術", 86, "daily"],
  ["産総研 ニュース", "Government", "https://www.aist.go.jp/aist_j/news/", "JP", "Asia", "ja", "科学・技術", 88, "weekly"],
  ["理化学研究所 プレスリリース", "Academic", "https://www.riken.jp/press/", "JP", "Asia", "ja", "科学・技術", 87, "weekly"],
  ["JST 研究成果", "Government", "https://www.jst.go.jp/pr/", "JP", "Asia", "ja", "科学・技術", 88, "weekly"],
  ["物質・材料研究機構 NIMS", "Academic", "https://www.nims.go.jp/news/", "JP", "Asia", "ja", "科学・技術", 89, "weekly"],
  ["東京大学 研究成果", "Academic", "https://www.u-tokyo.ac.jp/focus/ja/press/", "JP", "Asia", "ja", "科学・技術", 86, "weekly"],
  ["京都大学 研究成果", "Academic", "https://www.kyoto-u.ac.jp/ja/research-news", "JP", "Asia", "ja", "科学・技術", 86, "weekly"],
  ["MIT News Materials", "Academic", "https://news.mit.edu/topic/materials", "US", "Global", "en", "科学・技術", 86, "weekly"],
  ["Stanford Engineering News", "Academic", "https://engineering.stanford.edu/news", "US", "Global", "en", "科学・技術", 85, "weekly"]
];

export const initialSources: Source[] = sourceSeeds.map((seed, index) => {
  const [name, source_type, url, country, region, language, category, reliability_score, crawl_frequency] = seed;
  return {
    id: `00000000-0000-5000-8000-${String(index + 1).padStart(12, "0")}`,
    name,
    source_type,
    url,
    country,
    region,
    language,
    category,
    reliability_score,
    crawl_frequency,
    is_active: true,
    created_at: now
  };
});
