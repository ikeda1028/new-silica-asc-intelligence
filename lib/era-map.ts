import type { CrawledItem, Source } from "@/lib/types";

type Movement = {
  domain: string;
  direction: string;
  velocity: number;
  signal: string;
  structuralShift: string;
  near: string;
  mid: string;
  long: string;
  tlaAction: string;
};

export const baseMovements: Movement[] = [
  {
    domain: "科学・技術",
    direction: "単一素材の性能競争から、用途別に設計される機能素材へ",
    velocity: 88,
    signal: "ナノ材料、バイオ由来素材、吸着材、熱制御、AI材料探索の更新が重なっている",
    structuralShift: "素材の価値は純度や価格だけでなく、用途ごとに調整できる構造制御と知財で決まる",
    near: "ASCの物性評価、比較データ、用途別サンプル設計が重要になる",
    mid: "大学・研究機関との共同研究が、導入企業の信頼形成に直結する",
    long: "AI材料探索と製造プロセス最適化により、素材開発の速度差が競争優位になる",
    tlaAction: "ASCの構造、純度、機能、比較優位を用途別に検証し、研究テーマとして束ねる"
  },
  {
    domain: "市場・産業",
    direction: "素材販売から、医療・農業・環境・建築への課題解決型導入へ",
    velocity: 82,
    signal: "ヘルスケア、農業、エネルギー、水処理、建築材料の需要が同時に動いている",
    structuralShift: "新素材の採用はスペックではなく、導入先の課題、規制、既存工程との適合で決まる",
    near: "導入相談を用途別に分類し、最初に勝てる市場を絞る必要がある",
    mid: "実証、共同研究、PoC、量産供給の順番設計が市場参入速度を左右する",
    long: "用途横断で実績が積み上がると、ASCは素材名ではなくプラットフォーム技術になる",
    tlaAction: "8ジャンル別に顧客課題、競合素材、導入障壁、収益モデルを並べる"
  },
  {
    domain: "政策・規制",
    direction: "環境配慮の掛け声から、循環資源・安全性・標準化の実装ルールへ",
    velocity: 78,
    signal: "循環経済、化学物質、安全性、医療機器、農業資材、知財政策の発信が増えている",
    structuralShift: "バイオ由来素材は、環境価値だけでなく安全性、品質保証、表示、規制適合で評価される",
    near: "ASCの表示、用途別規制、特許出願、標準化候補を整理する必要がある",
    mid: "政府補助、研究助成、公共調達、国際標準への接続が参入障壁になる",
    long: "規制と標準を先に読める企業が、新素材市場のルール形成に参加できる",
    tlaAction: "政策・規制・知財の監視を、研究開発と営業の意思決定に直結させる"
  },
  {
    domain: "社会・環境",
    direction: "廃棄物処理から、農業廃棄物を価値化する社会実装へ",
    velocity: 74,
    signal: "水、食料、脱炭素、循環資源、地域農業、社会受容の論点が重なっている",
    structuralShift: "もみ殻由来という出自は、素材性能だけでなく地域循環、農業所得、環境価値の物語を持つ",
    near: "社会的説明は、世界初・高機能だけでなく、どの課題をどの指標で改善するかが問われる",
    mid: "農業・自治体・企業・研究機関の連携が、信頼と導入速度を左右する",
    long: "循環型素材の社会的正当性が、ブランド価値と採用力を高める",
    tlaAction: "ASCを環境価値、地域循環、研究成果、産業実装をつなぐストーリーとして設計する"
  }
];

export function getEraMovements(sources: Source[], items: CrawledItem[]) {
  return baseMovements.map((movement) => {
    const sourceCount = sources.filter((source) => source.category === movement.domain && source.is_active).length;
    const itemCount = items.filter((item) => item.category === movement.domain).length;
    const observedVelocity = Math.min(98, movement.velocity + Math.min(10, itemCount * 2));

    return {
      ...movement,
      sourceCount,
      itemCount,
      observedVelocity
    };
  }).sort((a, b) => b.observedVelocity - a.observedVelocity);
}

export function getEraThesis(items: CrawledItem[]) {
  if (items.length === 0) {
    return "いまは、循環資源・次世代素材・AI材料探索・用途別規制が同時に進み、新素材は性能だけでなく、知財、共同研究、導入実績、社会的説明の総合力で評価される局面に入っています。";
  }

  const topCategories = Array.from(new Set(items.map((item) => item.category).filter(Boolean))).slice(0, 3);
  return `${topCategories.join("・")}のシグナルが重なっています。ニューシリカASCは、素材単体ではなく、政策・市場・社会受容・科学技術が連動する構造の中で読む必要があります。`;
}

export const quadrantTable = [
  {
    quadrant: "政策",
    coreQuestion: "どの規制・標準・知財が導入条件を決めるのか",
    currentShift: "環境配慮から、循環資源、安全性、用途別規制、標準化の実装へ",
    watchingSignals: "特許、化学物質規制、医療機器、農業資材、補助金、標準化、公共調達",
    futureHypothesis: "ASCは、規制適合と知財ポジションを先に取るほど参入障壁を作れる",
    tlaImplication: "用途別の規制・知財・標準化マップを作り、共同研究と営業の順番を決める"
  },
  {
    quadrant: "市場",
    coreQuestion: "どの用途が最初の売上と実績を作るのか",
    currentShift: "素材スペックの比較から、顧客課題に合わせた課題解決型導入へ",
    watchingSignals: "医療、農業、環境、水、エネルギー、建築、半導体、競合素材、投資動向",
    futureHypothesis: "8ジャンルの中で、規制が軽く検証が速い用途から実績化が進む",
    tlaImplication: "用途別に顧客課題、競合、導入障壁、PoC設計、収益モデルを並べる"
  },
  {
    quadrant: "社会",
    coreQuestion: "人々はこの素材を何の解決策として受け止めるのか",
    currentShift: "廃棄物利用の物語から、地域循環・水・食料・脱炭素への貢献証明へ",
    watchingSignals: "循環経済、農業廃棄物、脱炭素、水資源、社会受容、ESG、地域連携",
    futureHypothesis: "もみ殻由来の文脈は、素材性能に社会的正当性を与える",
    tlaImplication: "世界初の機能素材であることに加え、地域と人類課題への貢献を指標化する"
  },
  {
    quadrant: "科学技術",
    coreQuestion: "どの性能と構造が模倣困難な差別化になるのか",
    currentShift: "高純度素材から、構造制御・用途最適化・AI材料探索を含む技術体系へ",
    watchingSignals: "ナノシリカ、吸着材、バイオシリカ、熱制御、DDS、触媒、半導体材料、論文",
    futureHypothesis: "149件規模の特許候補は、研究データと用途別実証が揃うほど価値が増す",
    tlaImplication: "物性評価、比較試験、用途別プロトタイプ、共同研究テーマを連動させる"
  }
];
