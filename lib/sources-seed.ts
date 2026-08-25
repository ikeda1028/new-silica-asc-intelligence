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
    name: "医療・ヘルスケア",
    thesis: "シリカの安全性、DDS、再生医療、診断材料、ウェルビーイング素材への応用可能性を見る"
  },
  {
    name: "農業・食料",
    thesis: "もみ殻由来素材、土壌改良、肥料、食品包装、農業廃棄物の価値化を見る"
  },
  {
    name: "環境・水",
    thesis: "水処理、吸着、マイクロプラスチック、循環資源、脱炭素素材としての需要を見る"
  },
  {
    name: "エネルギー",
    thesis: "蓄電池、断熱、触媒、太陽光、次世代エネルギー部材への接続を見る"
  },
  {
    name: "建築・インフラ",
    thesis: "高機能コンクリート、断熱、耐火、軽量材、都市インフラ更新の需要を見る"
  },
  {
    name: "AI・半導体",
    thesis: "半導体材料、熱制御、精密材料、AIによる材料探索と製造最適化を見る"
  },
  {
    name: "知財・標準化",
    thesis: "149件規模の特許候補、標準化、規制適合、参入障壁の形成を見る"
  },
  {
    name: "研究連携・導入",
    thesis: "大学、研究機関、企業、政府機関との共同研究と導入相談の増減を見る"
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
