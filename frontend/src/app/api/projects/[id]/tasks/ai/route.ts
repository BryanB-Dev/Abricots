import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_TOKEN_COOKIE, getBackendBaseUrl } from "@/lib/auth";

type GeneratedTask = {
  title: string;
  description: string;
  dueDate: string | null;
  status: "todo" | "in_progress" | "done";
  assigneeEmails: string[];
};

function clampTitle(input: string) {
  return (input || "").trim().slice(0, 80) || "Nouvelle tâche IA";
}

function normalizeTask(generated: any, fallbackDescription: string): GeneratedTask {
  const allowedStatus = new Set(["todo", "in_progress", "done"]);
  const status = allowedStatus.has(generated?.status) ? generated.status : "todo";

  return {
    title: clampTitle(generated?.title || fallbackDescription),
    description: (generated?.description || fallbackDescription || "Tâche générée automatiquement.").toString(),
    dueDate: generated?.dueDate || null,
    status,
    assigneeEmails: Array.isArray(generated?.assigneeEmails)
      ? generated.assigneeEmails.filter((x: unknown) => typeof x === "string")
      : [],
  };
}

function tokenize(value: string) {
  return (value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function scoreSimilarity(a: string, b: string) {
  const aTokens = new Set(tokenize(a));
  const bTokens = tokenize(b);
  if (aTokens.size === 0 || bTokens.length === 0) return 0;
  let overlap = 0;
  for (const token of bTokens) {
    if (aTokens.has(token)) overlap += 1;
  }
  return overlap / Math.max(aTokens.size, 1);
}

function buildFallbackList(prompt: string, similarTasks: any[]): GeneratedTask[] {
  const seed = clampTitle(prompt);
  const base = [
    {
      title: `Cadrer: ${seed}`,
      description: "Préciser le besoin, les objectifs et les critères d'acceptation.",
      dueDate: null,
      status: "todo" as const,
      assigneeEmails: [],
    },
    {
      title: `Réaliser: ${seed}`,
      description: "Implémenter la solution et documenter les choix techniques.",
      dueDate: null,
      status: "todo" as const,
      assigneeEmails: [],
    },
    {
      title: `Valider: ${seed}`,
      description: "Tester le résultat et vérifier la conformité aux critères d'acceptation.",
      dueDate: null,
      status: "todo" as const,
      assigneeEmails: [],
    },
  ];

  if (similarTasks.length > 0) {
    const first = similarTasks[0];
    base[0].description = `S'inspirer de la tâche existante: ${first.title || "Sans titre"}. ${base[0].description}`;
  }

  return base;
}

function extractJsonObjectOrArray(rawText: string) {
  const fenced = rawText.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fenced?.[1] || rawText;

  const arrayMatch = candidate.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    try {
      return JSON.parse(arrayMatch[0]);
    } catch {
      // continue
    }
  }

  const objMatch = candidate.match(/\{[\s\S]*\}/);
  if (objMatch) {
    try {
      return JSON.parse(objMatch[0]);
    } catch {
      // continue
    }
  }

  return null;
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: projectId } = await params;

    if (!projectId) {
      return NextResponse.json({ success: false, message: "ID du projet manquant" }, { status: 400 });
    }

    const body = await request.json();
    const description = (body.description || "").toString().trim();

    if (!description) {
      return NextResponse.json({ success: false, message: "Prompt manquant" }, { status: 400 });
    }

    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;

    // Retrieval step: load project tasks and keep the most similar ones.
    // Prefer embeddings-based similarity (OpenAI or HuggingFace) when an API key is available,
    // otherwise fall back to simple token overlap scoring.
    let similarTasks: any[] = [];
    if (token) {
      try {
        const tasksRes = await fetch(`${getBackendBaseUrl()}/projects/${projectId}/tasks`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (tasksRes.ok) {
          const tasksPayload = await tasksRes.json();
          const taskList = Array.isArray(tasksPayload?.data)
            ? tasksPayload.data
            : Array.isArray(tasksPayload)
              ? tasksPayload
              : [];

          // Try embeddings first
          const openaiKey = process.env.OPENAI_API_KEY;
          const hfKey = process.env.HF_API_KEY;

          const getEmbedding = async (text: string): Promise<number[] | null> => {
            try {
              if (openaiKey) {
                const res = await fetch("https://api.openai.com/v1/embeddings", {
                  method: "POST",
                  headers: {
                    Authorization: `Bearer ${openaiKey}`,
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({ model: "text-embedding-3-small", input: text }),
                });

                if (!res.ok) return null;
                const j = await res.json();
                const vec = j?.data?.[0]?.embedding;
                return Array.isArray(vec) ? vec : null;
              }

              if (hfKey) {
                // Hugging Face embeddings: POST to model endpoint with inputs; model chosen by env or default
                const hfModel = process.env.NEXT_PUBLIC_HF_EMBEDDING_MODEL || "sentence-transformers/all-MiniLM-L6-v2";
                const res = await fetch(`https://api-inference.huggingface.co/models/${hfModel}`, {
                  method: "POST",
                  headers: {
                    Authorization: `Bearer ${hfKey}`,
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({ inputs: text }),
                });

                if (!res.ok) return null;
                const json = await res.json();
                // HF may return { embeddings: [...] } or [{embedding: [...] }] or {embedding: [...]}
                const candidate = json?.embedding || json?.embeddings || (Array.isArray(json) && (json[0]?.embedding || json[0]?.vector));
                if (Array.isArray(candidate)) return candidate;
                // Some models return directly an array
                if (Array.isArray(json)) {
                  const first = json[0];
                  if (Array.isArray(first)) return first;
                }
                return null;
              }

              return null;
            } catch {
              return null;
            }
          };

          const cosine = (a: number[], b: number[]) => {
            let dot = 0;
            let na = 0;
            let nb = 0;
            for (let i = 0; i < Math.min(a.length, b.length); i++) {
              dot += a[i] * b[i];
              na += a[i] * a[i];
              nb += b[i] * b[i];
            }
            if (na === 0 || nb === 0) return 0;
            return dot / (Math.sqrt(na) * Math.sqrt(nb));
          };

          let promptEmbedding: number[] | null = null;
          try {
            promptEmbedding = await getEmbedding(description);
          } catch {
            promptEmbedding = null;
          }

          if (promptEmbedding) {
            const scored: any[] = [];
            for (const task of taskList) {
              const content = `${task?.title || ""} ${task?.description || ""}`;
              const emb = await getEmbedding(content).catch(() => null);
              if (!Array.isArray(emb)) continue;
              const sim = cosine(promptEmbedding, emb);
              if (sim > 0) scored.push({ ...task, _score: sim });
            }

            similarTasks = scored.sort((a, b) => b._score - a._score).slice(0, 6);
          } else {
            // fallback lexical scoring
            similarTasks = taskList
              .map((task: any) => ({
                ...task,
                _score: scoreSimilarity(description, `${task?.title || ""} ${task?.description || ""}`),
              }))
              .filter((task: any) => task._score > 0)
              .sort((a: any, b: any) => b._score - a._score)
              .slice(0, 6);
          }
        }
      } catch {
        // Retrieval failures should not block generation.
      }
    }

    const llmUrl = process.env.MISTRAL_API_URL || process.env.NEXT_PUBLIC_MISTRAL_API_URL ||
      "https://api-inference.huggingface.co/models/mistralai/mistral-7b-instruct";
    const apiKey = process.env.MISTRAL_API_KEY || process.env.HF_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        success: true,
        warning: "LLM API key non configurée - fallback local utilisé",
        generatedTasks: buildFallbackList(description, similarTasks),
        retrieval: {
          usedTasks: similarTasks.map((task) => ({ title: task.title, description: task.description })),
        },
      });
    }

    const retrievalContext = similarTasks.length
      ? similarTasks
          .map((task, index) => `${index + 1}. ${task?.title || "Sans titre"} - ${task?.description || ""}`)
          .join("\n")
      : "Aucune tâche similaire trouvée.";

    const prompt = `Tu es un assistant de planification projet.
Objectif: générer une LISTE de tâches à partir du prompt utilisateur et du contexte de tâches existantes.

Prompt utilisateur:
"${description.replace(/\"/g, "\\\"")}"

Tâches similaires déjà présentes dans le projet:
${retrievalContext}

Réponds STRICTEMENT en JSON valide au format:
{
  "tasks": [
    {
      "title": "string",
      "description": "string",
      "dueDate": null,
      "status": "todo",
      "assigneeEmails": []
    }
  ]
}

Contraintes:
- Génère entre 3 et 8 tâches.
- N'ajoute aucun texte hors JSON.
- status doit être parmi: todo, in_progress, done.`;

    const llmRes = await fetch(llmUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 700,
          temperature: 0.2,
        },
      }),
    });

    if (!llmRes.ok) {
      return NextResponse.json({
        success: true,
        warning: `LLM indisponible (${llmRes.status}) - fallback local utilisé`,
        generatedTasks: buildFallbackList(description, similarTasks),
        retrieval: {
          usedTasks: similarTasks.map((task) => ({ title: task.title, description: task.description })),
        },
      });
    }

    const contentType = llmRes.headers.get("content-type") || "";
    let text: string;
    if (contentType.includes("application/json")) {
      const json = await llmRes.json();
      if (Array.isArray(json) && json[0]?.generated_text) text = json[0].generated_text;
      else if (json?.generated_text) text = json.generated_text;
      else text = JSON.stringify(json);
    } else {
      text = await llmRes.text();
    }

    const parsed = extractJsonObjectOrArray(text);
    const rawTasks = Array.isArray(parsed)
      ? parsed
      : Array.isArray((parsed as any)?.tasks)
        ? (parsed as any).tasks
        : [];

    const normalized = (rawTasks.length > 0 ? rawTasks : buildFallbackList(description, similarTasks))
      .slice(0, 8)
      .map((task: any) => normalizeTask(task, description));

    return NextResponse.json({
      success: true,
      generatedTasks: normalized,
      retrieval: {
        usedTasks: similarTasks.map((task) => ({ title: task.title, description: task.description })),
      },
    });
  } catch (error: any) {
    return NextResponse.json({
      success: true,
      warning: error?.message || "Erreur IA - fallback local utilisé",
      generatedTasks: buildFallbackList("Tâches du projet", []),
      retrieval: {
        usedTasks: [],
      },
    });
  }
}
