import OpenAI from "openai";
import { z } from "zod";
import { getOpenAiApiKey, getOpenAiFallbackModel, getOpenAiModel } from "@/lib/openai-config";
import type { Analysis, CrawledItem } from "@/lib/types";

const analysisSchema = z.object({
  what_happened: z.string(),
  why_important: z.string(),
  underlying_structure: z.string(),
  strengthening_forces: z.array(z.string()),
  weakening_forces: z.array(z.string()),
  stakeholders: z.array(z.string()),
  medium_term_meaning: z.string(),
  future_hypotheses: z.array(z.object({
    title: z.string(),
    description: z.string(),
    time_horizon: z.enum(["3_months", "1_year", "3_years"]),
    confidence_level: z.enum(["low", "medium", "high"]),
    evidence: z.string()
  })),
  risks: z.array(z.string()),
  opportunities: z.array(z.string()),
  tla_implications: z.object({
    education: z.string(),
    human_resource_development: z.string(),
    regional_revitalization: z.string(),
    content_business: z.string(),
    dao_nft_certification: z.string(),
    investment_theme: z.string(),
    proposal_targets: z.array(z.string())
  }),
  summary_ja: z.string(),
  category: z.string(),
  importance_score: z.number().min(0).max(100)
});

export async function analyzeItem(item: CrawledItem) {
  const apiKey = getOpenAiApiKey();
  if (!apiKey) {
    return createFallbackAnalysis(item);
  }

  const openai = new OpenAI({ apiKey, timeout: 12_000, maxRetries: 0 });
  const model = getOpenAiModel();
  const fallbackModel = getOpenAiFallbackModel();
  const createCompletion = (selectedModel: string) => openai.chat.completions.create({
    model: selectedModel,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: "あなたは新素材、規制、知財、産学連携、市場導入の構造分析者です。出力は必ずJSONのみ。本文の再配布ではなく、要約と分析を日本語で生成してください。"
      },
      {
        role: "user",
        content: JSON.stringify({
          title: item.title,
          url: item.url,
          category: item.category,
          text: (item.extracted_text || item.raw_text || "").slice(0, 12000),
          requiredKeys: Object.keys(analysisSchema.shape)
        })
      }
    ]
  });

  let completion;
  try {
    completion = await createCompletion(model);
  } catch (error) {
    if (model === fallbackModel) throw error;
    completion = await createCompletion(fallbackModel);
  }

  const parsed = analysisSchema.parse(JSON.parse(completion.choices[0]?.message.content || "{}"));
  return {
    id: crypto.randomUUID(),
    crawled_item_id: item.id,
    ...parsed,
    created_at: new Date().toISOString()
  } satisfies Analysis & { summary_ja: string; category: string; importance_score: number };
}

function createFallbackAnalysis(item: CrawledItem) {
  return {
    id: crypto.randomUUID(),
    crawled_item_id: item.id,
    what_happened: `${item.title} に関する新しい公開情報が検出されました。`,
    why_important: "信頼度の高い情報源からの更新であり、ASCの用途探索、規制対応、市場導入、共同研究の変化兆候として継続観測する価値があります。",
    underlying_structure: "制度、知財、素材性能、導入先の課題、社会受容、供給体制の相互作用が意思決定の速度と方向を左右しています。",
    strengthening_forces: ["循環資源政策", "先端材料投資", "産学官連携"],
    weakening_forces: ["規制摩擦", "社会的受容の遅れ", "量産・品質保証の制約"],
    stakeholders: ["政府", "企業", "研究機関", "地域・農業コミュニティ"],
    medium_term_meaning: "今後1年程度で、用途別の実証、共同研究、規制確認、導入相談に関する機会が増える可能性があります。",
    future_hypotheses: [
      {
        title: "制度実装の加速",
        description: "関連する政策や投資が試行段階から実装段階へ進む。",
        time_horizon: "1_year",
        confidence_level: "medium",
        evidence: item.url
      }
    ],
    risks: ["情報の一次性不足", "地域差の過小評価"],
    opportunities: ["共同研究テーマ化", "用途別PoC化", "導入候補企業への提案化"],
    tla_implications: {
      education: "ASCの社会実装を説明する研究・研修コンテンツの素材になります。",
      human_resource_development: "素材、規制、知財、市場導入を横断できる人材育成に接続できます。",
      regional_revitalization: "もみ殻資源と地域産業をつなぐ自治体向け仮説提案に展開できます。",
      content_business: "用途別レポート、共同研究提案、投資家向け資料の素材になります。",
      dao_nft_certification: "研究実証やサンプル評価の履歴証明テーマとして検討できます。",
      investment_theme: "循環資源、先端材料、環境技術の交差領域を投資テーマとして観測できます。",
      proposal_targets: ["研究機関", "素材・化学企業", "自治体", "導入候補企業"]
    },
    summary_ja: item.extracted_text?.slice(0, 180) || "本文抽出前のため、詳細要約は未生成です。",
    category: item.category || "未分類",
    importance_score: item.importance_score || 60,
    created_at: new Date().toISOString()
  } satisfies Analysis & { summary_ja: string; category: string; importance_score: number };
}
