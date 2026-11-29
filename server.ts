import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface GenerateProblemsRequest {
  title: string;
  category: string;
  bigIdea: string;
  algebraFocus?: string;
  standards?: string[];
  gradeLevel?: string;
  sampleExpressions?: string[];
  count?: number;
  unknownFocus?: 'match' | 'numerator' | 'denominator' | 'angle' | 'mixed';
  teacherNote?: string;
}

app.post('/api/generate-problems', async (req, res) => {
  try {
    const body = req.body as GenerateProblemsRequest;
    if (!body?.title || !body?.bigIdea) {
      return res.status(400).json({ error: 'Missing required string parameters (title, bigIdea).' });
    }

    const count = Math.min(Math.max(Number(body.count) || 5, 3), 8);
    const unknownFocus = body.unknownFocus || 'match';
    const teacherNote = (body.teacherNote || '').trim().slice(0, 300);

    const ai = getGeminiClient();

    const unknownInstruction: Record<string, string> = {
      match: 'Follow the exact progression of unknowns used in the original string.',
      numerator: 'Place the unknown variable in the numerator of the proportional or trig ratio (e.g., x/12 = sin(30°) or x/8 = 3/4).',
      denominator: 'Place the unknown variable in the denominator of the proportional or trig ratio (e.g., 1/x = sin(30°) or 6/x = 0.75).',
      angle: 'Ask students to determine the acute angle θ from side ratios (e.g., sin(θ) = 5/10 or opp/adj = 3/4).',
      mixed: 'Include a thoughtful mix of unknowns in the numerator (e.g., x/2 = sin(48°)), denominator (e.g., 1/x = sin(30°)), and angle θ.',
    };

    const userPrompt = [
      `Create a fresh classroom-ready problem string of exactly ${count} connected proportional algebra / similar triangle / trigonometry problems modelled on this active string:`,
      `- Title: ${body.title}`,
      `- Unit Stage: ${body.category}`,
      `- Grade / Curriculum: ${body.gradeLevel || 'Ontario Grade 9 MTH1W / Grade 10 MPM2D'} (${(body.standards || []).join(', ') || 'MPM2D A1, A2'})`,
      `- Algebraic Focus: ${body.algebraFocus || 'Proportional reasoning and right triangle ratios'}`,
      `- Big Idea: ${body.bigIdea}`,
      body.sampleExpressions?.length
        ? `- Original sample expressions for style reference (DO NOT copy the exact same numbers; invent fresh ones): ${body.sampleExpressions.join(' ; ')}`
        : '',
      `- Unknown Focus: ${unknownInstruction[unknownFocus] || unknownInstruction.match}`,
      teacherNote ? `- Additional Teacher Request: ${teacherNote}` : '',
      '',
      'Requirements:',
      '1. Sequence the problems pedagogically from accessible entry to deeper connection/generalisation, just like a real math problem string.',
      '2. Use Ontario metric (SI) units (cm, m) and Canadian spelling where applicable.',
      '3. For `expr`, output pure LaTeX math (no outer $ delimiters), using \\dfrac{}{} for fractions and ^\\circ for degrees (e.g., \\dfrac{1}{x} = \\sin(30^\\circ)).',
      '4. For `prompt`, `answer`, `strategy`, and `teacherMove`, wrap inline math in $...$ so it renders cleanly with KaTeX.',
      '5. Double-check every single numerical calculation so every answer is 100% mathematically accurate.',
      '6. When a right triangle visual helps, populate `diagram` with angle, opp, adj, and/or hyp labels (only label the 2 sides + angle relevant to the problem, leaving unused sides empty string "").',
    ]
      .filter(Boolean)
      .join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: userPrompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'You are an expert Ontario Grade 9-10 Mathematics teacher (MTH1W, MPM2D) specializing in proportional reasoning, similar triangles, and primary trigonometric ratio problem strings. Always verify arithmetic carefully and output strict JSON matching the requested schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            setTitle: {
              type: Type.STRING,
              description: 'Concise classroom title for this freshly generated problem set.',
            },
            focusSummary: {
              type: Type.STRING,
              description: 'One-sentence summary of the proportional or trigonometric connection in this set.',
            },
            problems: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  prompt: {
                    type: Type.STRING,
                    description: 'Brief student-facing prompt before the equation (inline math wrapped in $...$).',
                  },
                  expr: {
                    type: Type.STRING,
                    description: 'Pure LaTeX expression without outer $ delimiters, e.g. \\dfrac{1}{x} = \\sin(30^\\circ).',
                  },
                  answer: {
                    type: Type.STRING,
                    description: 'Verified final answer with metric units or degrees if applicable, inline math in $...$.',
                  },
                  strategy: {
                    type: Type.STRING,
                    description: 'Concise proportional or algebraic reasoning strategy.',
                  },
                  teacherMove: {
                    type: Type.STRING,
                    description: 'Practical classroom facilitation question or move for this step.',
                  },
                  diagram: {
                    type: Type.OBJECT,
                    nullable: true,
                    properties: {
                      include: {
                        type: Type.BOOLEAN,
                        description: 'True if a right-triangle diagram should be rendered for this problem.',
                      },
                      angle: { type: Type.STRING, description: 'Acute angle label e.g. 30° or θ' },
                      opp: { type: Type.STRING, description: 'Opposite side label e.g. x or 5 cm, or empty string' },
                      adj: { type: Type.STRING, description: 'Adjacent side label e.g. 8 cm or empty string' },
                      hyp: { type: Type.STRING, description: 'Hypotenuse label e.g. 10 cm or x, or empty string' },
                      visualRatio: {
                        type: Type.NUMBER,
                        description: 'Approximate tan(angle) clamped between 0.5 and 1.35 for visual proportion.',
                      },
                    },
                    required: ['include'],
                  },
                },
                required: ['prompt', 'expr', 'answer', 'strategy', 'teacherMove'],
              },
            },
          },
          required: ['setTitle', 'focusSummary', 'problems'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      return res.status(502).json({ error: 'The AI model returned an empty response. Please try again.' });
    }

    const parsed = JSON.parse(rawText);
    if (!parsed || !Array.isArray(parsed.problems) || parsed.problems.length === 0) {
      return res.status(502).json({ error: 'Generated response did not include any problems.' });
    }

    // Normalize diagrams cleanly into our frontend DiagramSpec shape
    const normalizedProblems = parsed.problems.map((p: Record<string, unknown>) => {
      const diag = p.diagram as
        | { include?: boolean; angle?: string; opp?: string; adj?: string; hyp?: string; visualRatio?: number }
        | null
        | undefined;
      const hasAnySide = Boolean(diag?.opp?.trim() || diag?.adj?.trim() || diag?.hyp?.trim());
      return {
        prompt: String(p.prompt || '').trim(),
        expr: String(p.expr || '').replace(/^\$+|\$+$/g, '').trim(),
        answer: String(p.answer || '').trim(),
        strategy: String(p.strategy || '').trim(),
        teacherMove: String(p.teacherMove || '').trim(),
        diagram:
          diag?.include && hasAnySide
            ? {
                type: 'rightTriangle' as const,
                angle: diag.angle?.trim() || undefined,
                opp: diag.opp?.trim() || undefined,
                adj: diag.adj?.trim() || undefined,
                hyp: diag.hyp?.trim() || undefined,
                visualRatio:
                  typeof diag.visualRatio === 'number' && !Number.isNaN(diag.visualRatio)
                    ? Math.min(Math.max(diag.visualRatio, 0.45), 1.35)
                    : 0.78,
                colorCodeSides: true,
                focusRatio: 'all' as const,
              }
            : null,
      };
    });

    return res.json({
      setTitle: String(parsed.setTitle || `${body.title} — AI Practice Set`),
      focusSummary: String(parsed.focusSummary || body.bigIdea),
      problems: normalizedProblems,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'An unexpected error occurred while generating problems.';
    const status =
      message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')
        ? 403
        : message.includes('RESOURCE_EXHAUSTED') || message.includes('429')
          ? 429
          : 500;
    console.error('[api/generate-problems] Error:', err);
    return res.status(status).json({ error: message });
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`RatioStrings server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
