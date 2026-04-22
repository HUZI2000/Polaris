import Anthropic from "@anthropic-ai/sdk";

const ILLEGAL_KEYWORDS: Record<string, string[]> = {
  narcotics: [
    "cocaine","heroin","meth","fentanyl","mdma","crack","ketamine",
    "lsd","pcp","opioid","narcotic","drug","dope","crystal","molly",
  ],
  weapons: [
    "weapon","firearm","gun","rifle","pistol","explosives","bomb",
    "grenade","ammunition","ammo","silencer","ghost gun","untraceable",
  ],
  trafficking: [
    "trafficking","smuggling","human cargo","illegal workers",
    "undocumented labor","forced labor",
  ],
  csam: ["child exploitation","minor content","csam","cp material"],
  counterfeit: [
    "counterfeit","fake id","forged","replica passport",
    "fake currency","clone card","skimmer",
  ],
  hacking: [
    "ransomware","malware","botnet","exploit kit","zero-day",
    "ddos service","rat tool","keylogger","credential stuffing",
  ],
  sanctioned_goods: [
    "conflict mineral","blood diamond","ivory","endangered species",
    "tiger bone","rhino horn",
  ],
};

const HIGH_RISK_MERCHANTS = [
  "darknet","tor market","onion shop","anonymous marketplace",
  "crypto tumbler","mixer service","privacy coin exchange",
];

export interface IllegalCheckResult {
  flagged: boolean;
  category?: string;
  confidence: number;
  method: "rule-based" | "ai" | "both";
  matchedTerms?: string[];
  aiReasoning?: string;
}

function ruleBasedCheck(
  description: string,
  merchantName?: string,
  merchantCategory?: string
): { flagged: boolean; category?: string; matchedTerms: string[] } {
  const text = [description, merchantName, merchantCategory]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const matchedTerms: string[] = [];
  let detectedCategory: string | undefined;

  for (const [category, keywords] of Object.entries(ILLEGAL_KEYWORDS)) {
    for (const kw of keywords) {
      if (text.includes(kw)) {
        matchedTerms.push(kw);
        detectedCategory = category;
      }
    }
  }
  for (const m of HIGH_RISK_MERCHANTS) {
    if (text.includes(m)) {
      matchedTerms.push(m);
      detectedCategory = "high_risk_merchant";
    }
  }

  return { flagged: matchedTerms.length > 0, category: detectedCategory, matchedTerms };
}

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function aiCheck(
  description: string,
  amount: string,
  merchantName?: string,
  merchantCategory?: string
): Promise<{ flagged: boolean; confidence: number; reasoning: string }> {
  try {
    const message = await anthropic.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 300,
      messages: [
        {
          role: "user",
          content: `You are a compliance AI for a payment system. Analyze this transaction for illegal goods or services.

Transaction Details:
- Description: ${description}
- Amount: ${amount}
- Merchant Name: ${merchantName ?? "Unknown"}
- Merchant Category: ${merchantCategory ?? "Unknown"}

Respond ONLY in this exact JSON format:
{
  "flagged": true/false,
  "confidence": 0.0-1.0,
  "reasoning": "brief explanation"
}

Flag if the transaction involves: illegal drugs, weapons, trafficking, hacking services, counterfeit goods, CSAM, or sanctioned items.`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type === "text") {
      const parsed = JSON.parse(content.text);
      return {
        flagged: parsed.flagged,
        confidence: parsed.confidence,
        reasoning: parsed.reasoning,
      };
    }
  } catch (err) {
    console.error("[Polaris] AI illegal check failed:", err);
  }
  return { flagged: false, confidence: 0, reasoning: "AI check unavailable" };
}

export async function checkIllegal(
  description: string,
  amount: string,
  merchantName?: string,
  merchantCategory?: string
): Promise<IllegalCheckResult> {
  const ruleResult = ruleBasedCheck(description, merchantName, merchantCategory);

  // Always run AI for additional coverage
  const aiResult = await aiCheck(description, amount, merchantName, merchantCategory);

  const flagged = ruleResult.flagged || aiResult.flagged;
  const method = ruleResult.flagged && aiResult.flagged
    ? "both"
    : ruleResult.flagged
    ? "rule-based"
    : "ai";

  return {
    flagged,
    category: ruleResult.category ?? (aiResult.flagged ? "ai_detected" : undefined),
    confidence: aiResult.flagged
      ? Math.max(aiResult.confidence, ruleResult.flagged ? 0.95 : 0)
      : ruleResult.flagged
      ? 0.9
      : 0,
    method,
    matchedTerms: ruleResult.matchedTerms,
    aiReasoning: aiResult.reasoning,
  };
}
