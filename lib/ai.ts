import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText } from "ai";
import {
  parseGeneratedFlashcards,
  parseWordDefinition,
  wordDefinitionSchema,
  type GeneratedFlashcard,
  type WordDefinition,
} from "@/lib/ai-parser";

export { wordDefinitionSchema };
export type { GeneratedFlashcard, WordDefinition };

// ---------------------------------------------------------------------------
// Cliente da IA (opencode Go) — isolado aqui para facilitar troca de provedor.
// Endpoint: https://opencode.ai/inference/go/openai/v1/chat/completions
// ---------------------------------------------------------------------------

const opencodeGo = createOpenAICompatible({
  name: "opencode-go",
  baseURL: "https://opencode.ai/inference/go/openai/v1",
  apiKey: process.env.OPENCODE_API_KEY,
  headers: {
    "User-Agent": "veterinaria-estudos/1.0",
  },
});

// Modelo gratuito da assinatura opencode Go. Pode ser sobrescrito via AI_MODEL.
const model = opencodeGo(process.env.AI_MODEL ?? "beam-free");

function sessionId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `sess-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// ---------------------------------------------------------------------------
// Pesquisa de palavra (significado + exemplos)
// ---------------------------------------------------------------------------

const DICTIONARY_SYSTEM_PROMPT = `Você é um assistente especializado em terminologia de medicina veterinária.
Sua tarefa é definir termos técnicos de forma precisa, didática e acessível.

REGRAS:
- Responda SEMPRE em português do Brasil.
- Responda APENAS com um objeto JSON válido, sem texto antes ou depois, no seguinte formato:
{
  "termo": "<termo pesquisado>",
  "definicao": "<definição de dicionário, clara e completa>",
  "exemplos": [
    { "texto": "<trecho ou paráfrase de uso real, extraído da literatura>", "fonte": "<referência bibliográfica>" }
  ],
  "sinonimos": ["<sinônimo 1>", "..."],
  "observacao": "<nota adicional relevante, ou string vazia se não houver>",
  "tagsSugeridas": ["<disciplina ou área veterinária, ex: Semiologia, Clínica Médica>"]
}
- Os exemplos devem ser BIBLIOGRÁFICOS: utilize trechos ou paráfrases fiéis de fontes veterinárias reconhecidas (livros-texto, manuais, artigos científicos). NÃO invente frases genéricas nem exemplos fictícios.
- Em "fonte", informe a referência da obra/autor/ano sempre que tiver confiança (ex.: "Merck Veterinary Manual", "Radostits et al., Veterinary Medicine, 10ª ed.").
- NUNCA fabrique uma citação. Se não souber a referência exata, escreva "Referência não identificada" em "fonte".
- Dê de 2 a 3 exemplos sempre que possível.
- Em "tagsSugeridas", sugira de 1 a 3 tags curtas de disciplina/área (ex.: "Semiologia", "Farmacologia", "Anatomia", "Cirurgia", "Pequenos Animais").
- Se o termo não for da área veterinária, defina-o normalmente no contexto de ciências da saúde e use fontes da área da saúde quando possível.`;

export async function searchWord(term: string): Promise<WordDefinition> {
  if (process.env.VET_LEXICAL_AI_MOCK === "true") {
    const clean = term.trim();
    return {
      termo: clean,
      definicao: `Definição veterinária determinística para ${clean}.`,
      exemplos: [
        {
          texto: `Avaliação clínica inicial considerando ${clean} em pequenos animais.`,
          fonte: "Merck Veterinary Manual (Mock)",
        },
      ],
      sinonimos: [`termo ${clean.toLowerCase()}`],
      observacao: "Resposta determinística de ambiente de teste.",
      tagsSugeridas: ["Semiologia", "Clínica Geral"],
    };
  }

  const prompt = `Defina o termo: "${term}"`;

  const { text } = await generateText({
    model,
    system: DICTIONARY_SYSTEM_PROMPT,
    prompt,
    temperature: 0.2,
    headers: {
      "x-opencode-session": sessionId(),
    },
  });

  if (!text.trim()) {
    throw new Error("A IA não retornou uma resposta.");
  }

  return parseWordDefinition(text, term);
}

// ---------------------------------------------------------------------------
// Geração de flashcards a partir de um contexto/assunto
// ---------------------------------------------------------------------------

const FLASHCARDS_SYSTEM_PROMPT = `Você é um assistente de estudos especializado em medicina veterinária.
Sua tarefa é criar flashcards simples de revisão.

REGRAS:
- Responda SEMPRE em português do Brasil.
- Responda APENAS com um array JSON válido, sem texto antes ou depois, no formato:
[
  { "frente": "<pergunta, frase ou palavra>", "verso": "<resposta>" }
]
- Cada card deve ter um único conceito claro na frente e a resposta no verso.
- Foque em termos, definições e conceitos importantes.`;

export async function generateFlashcards(
  context: string,
  count = 8,
): Promise<GeneratedFlashcard[]> {
  if (process.env.VET_LEXICAL_AI_MOCK === "true") {
    const total = Math.max(1, Math.min(count, 20));
    return Array.from({ length: total }, (_, index) => ({
      front: `Conceito ${index + 1}: ${context.trim().slice(0, 40)}`,
      back: `Resumo clínico determinístico ${index + 1}.`,
    }));
  }

  const prompt = `Crie ${count} flashcards sobre o seguinte contexto/assunto:\n\n${context}`;

  const { text } = await generateText({
    model,
    system: FLASHCARDS_SYSTEM_PROMPT,
    prompt,
    temperature: 0.4,
    headers: {
      "x-opencode-session": sessionId(),
    },
  });

  try {
    return parseGeneratedFlashcards(text);
  } catch {
    throw new Error(
      "Não foi possível gerar os flashcards. Tente reformular o assunto.",
    );
  }
}
