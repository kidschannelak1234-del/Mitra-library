const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

export interface AIGenerateOptions {
  model?: string;
  prompt: string;
  systemPrompt?: string;
  maxTokens?: number;
}

export async function generateWithAI(options: AIGenerateOptions): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY not configured");

  const model = options.model || "openrouter/owl-alpha";

  const response = await fetch(OPENROUTER_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://studyvault.ai",
      "X-Title": "StudyVault AI",
    },
    body: JSON.stringify({
      model,
      messages: [
        ...(options.systemPrompt
          ? [{ role: "system", content: options.systemPrompt }]
          : []),
        { role: "user", content: options.prompt },
      ],
      max_tokens: options.maxTokens || 4000,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenRouter API error: ${err}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
}

export const FREE_MODELS = [
  { id: "openrouter/owl-alpha", name: "Owl Alpha (Free)" },
  { id: "openrouter/optimus-alpha", name: "Optimus Alpha (Free)" },
];

export function buildNotesPrompt(className: string, subject: string, chapter: string): string {
  return `Generate comprehensive study notes for:
Class: ${className}
Subject: ${subject}
Chapter: ${chapter}

Please provide:
1. Introduction and overview (2-3 paragraphs)
2. Key concepts and definitions (at least 8-10 points)
3. Important topics explained in detail
4. Real-world applications or examples
5. Common mistakes to avoid
6. Quick revision points (bullet points)

Format the response with clear headings using ## and ### markdown. Make it student-friendly, comprehensive yet easy to understand.`;
}

export function buildMCQPrompt(className: string, subject: string, chapter: string): string {
  return `Generate exactly 10 multiple choice questions (MCQs) for:
Class: ${className}
Subject: ${subject}
Chapter: ${chapter}

For each question provide:
- Question number and text
- 4 options labeled A, B, C, D
- Correct answer
- Brief explanation (1-2 lines)

Format as JSON array:
[
  {
    "question": "question text",
    "options": ["A. option1", "B. option2", "C. option3", "D. option4"],
    "correct": "A",
    "explanation": "explanation text"
  }
]

Make questions varied in difficulty (easy, medium, hard). Include concept-based and application-based questions.`;
}

export function buildSubjectivePrompt(className: string, subject: string, chapter: string): string {
  return `Generate exactly 10 subjective questions for:
Class: ${className}
Subject: ${subject}
Chapter: ${chapter}

Include:
- 3 short answer questions (2-3 marks)
- 4 medium questions (4-5 marks)
- 3 long answer questions (6-8 marks)

Format as JSON array:
[
  {
    "question": "question text",
    "marks": 3,
    "answer": "detailed answer",
    "keyPoints": ["point1", "point2"]
  }
]`;
}

export function buildFormulaPrompt(className: string, subject: string, chapter: string): string {
  return `Create a comprehensive formula sheet for:
Class: ${className}
Subject: ${subject}
Chapter: ${chapter}

Include:
1. All important formulas with clear notation
2. Units and dimensions where applicable
3. Conditions/assumptions for each formula
4. Quick memory tips or mnemonics
5. Derived formulas

Format with clear sections using ## headings. Use proper mathematical notation.`;
}

export function buildPYQPrompt(className: string, subject: string, chapter: string): string {
  return `Generate 10 previous year exam style questions for:
Class: ${className}
Subject: ${subject}
Chapter: ${chapter}

Create questions in the style of CBSE/State board exams from years 2018-2024.
Include both MCQ and descriptive questions.

Format as JSON array:
[
  {
    "year": 2022,
    "question": "question text",
    "type": "mcq or subjective",
    "marks": 2,
    "options": ["A. opt1", "B. opt2", "C. opt3", "D. opt4"],
    "answer": "answer text",
    "explanation": "explanation"
  }
]`;
}
