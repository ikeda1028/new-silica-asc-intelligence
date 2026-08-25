import type { CrawledItem, Source } from "@/lib/types";

export const countryFocus = [
  { code: "JP", name: "日本", thesis: "もみ殻資源、素材研究、知財、政府助成、製造業の実装先が集まる本拠地" },
  { code: "US", name: "米国", thesis: "医療、半導体、AI材料探索、スタートアップ資本が新素材の大型用途を作る市場" },
  { code: "EU", name: "EU", thesis: "化学物質規制、循環経済、標準化、環境表示が素材採用のルールを作る圏域" },
  { code: "CN", name: "中国", thesis: "シリカ、電池、太陽光、建材、量産サプライチェーンで競争圧力が強い国" },
  { code: "IN", name: "インド", thesis: "農業廃棄物、食料、水、医療アクセス、成長市場が重なる用途探索先" },
  { code: "SG", name: "シンガポール", thesis: "素材・バイオ・水処理・知財管理のアジア実証ハブになり得る国" },
  { code: "DE", name: "ドイツ", thesis: "化学、製造、建材、環境規制、産学連携が強い欧州導入候補" },
  { code: "KR", name: "韓国", thesis: "半導体、電池、先端材料、量産技術との接続が見える国" },
  { code: "TW", name: "台湾", thesis: "半導体材料、熱制御、精密製造の評価接点を持つ地域" },
  { code: "ID", name: "インドネシア", thesis: "米作、農業廃棄物、資源、ASEAN市場が交差する国" },
  { code: "VN", name: "ベトナム", thesis: "米作、製造業移転、環境インフラ需要が重なる国" },
  { code: "TH", name: "タイ", thesis: "農業、食品、バイオ循環、ASEAN製造業の接続先" },
  { code: "BR", name: "ブラジル", thesis: "農業大国、バイオ資源、環境市場、水資源の大型用途がある国" },
  { code: "ZA", name: "南アフリカ", thesis: "水、鉱物、エネルギー転換、インフラ更新の課題がある国" }
];

const categoryLabels = [
  { key: "policy", label: "政策", category: "政策・規制" },
  { key: "market", label: "市場", category: "市場・産業" },
  { key: "society", label: "社会", category: "社会・環境" },
  { key: "technology", label: "技術", category: "科学・技術" }
] as const;

export function buildCountryLayer(sources: Source[], items: CrawledItem[]) {
  return countryFocus.map((country) => {
    const quadrants = categoryLabels.map((quadrant) => {
      const sourceCount = sources.filter((source) => source.country === country.code && source.category === quadrant.category).length;
      const signalCount = items.filter((item) => {
        const itemSource = sources.find((source) => source.id === item.source_id);
        return item.category === quadrant.category && itemSource?.country === country.code;
      }).length;

      return {
        ...quadrant,
        sourceCount,
        signalCount,
        strength: Math.min(99, sourceCount * 12 + signalCount * 8)
      };
    });

    const totalSources = quadrants.reduce((sum, quadrant) => sum + quadrant.sourceCount, 0);
    const totalSignals = quadrants.reduce((sum, quadrant) => sum + quadrant.signalCount, 0);

    return {
      ...country,
      quadrants,
      totalSources,
      totalSignals,
      coverageScore: Math.min(100, totalSources * 8 + totalSignals * 4)
    };
  }).sort((a, b) => b.coverageScore - a.coverageScore);
}
