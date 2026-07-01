import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// AI Endpoint: Breakdown a high-level task into subtasks
app.post("/api/ai/breakdown", async (req: express.Request, res: express.Response): Promise<void> => {
  try {
    const { title, description, priority, dueDate } = req.body;

    if (!title) {
       res.status(400).json({ error: "Task title is required" });
       return;
    }

    if (!process.env.GEMINI_API_KEY) {
       res.status(500).json({
        error: "Gemini API key is not configured in Secrets",
        message: "Please configure your GEMINI_API_KEY in Settings > Secrets."
      });
      return;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Break down the following productivity task into detailed, highly actionable, bite-sized subtasks (up to 5), suggest 2-3 focused category tags, and optimize the task description to be crisp and motivating.
      
      Task Title: "${title}"
      Task Description: "${description || "None provided"}"
      Priority: "${priority || "Medium"}"
      Due Date: "${dueDate || "No specific deadline"}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["optimizedDescription", "suggestedTags", "subtasks"],
          properties: {
            optimizedDescription: {
              type: Type.STRING,
              description: "An improved, exciting, and highly motivating explanation of what needs to be achieved in 1-2 sentences."
            },
            suggestedTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2 to 3 tags that describe the context or skillset required (e.g., 'Writing', 'Code', 'Admin', 'Wellness')."
            },
            subtasks: {
              type: Type.ARRAY,
              description: "Actionable, precise steps to accomplish the task.",
              items: {
                type: Type.OBJECT,
                required: ["title", "estimatedMinutes"],
                properties: {
                  title: {
                    type: Type.STRING,
                    description: "Concrete step description starting with an active verb."
                  },
                  estimatedMinutes: {
                    type: Type.INTEGER,
                    description: "Estimated time to complete this step in minutes."
                  }
                }
              }
            }
          }
        }
      }
    });

    const parsedResult = JSON.parse(response.text?.trim() || "{}");
    res.json(parsedResult);
  } catch (error: any) {
    console.error("AI Breakdown Error:", error);
    res.status(500).json({ error: "Failed to generate breakdown", details: error.message });
  }
});

// AI Endpoint: Analyze general list and suggest custom productivity advice / next focus targets
app.post("/api/ai/suggest", async (req: express.Request, res: express.Response): Promise<void> => {
  try {
    const { tasks, currentStreak, pomodoroSessionsToday } = req.body;

    if (!process.env.GEMINI_API_KEY) {
       res.status(500).json({
        error: "Gemini API key is not configured in Secrets",
        message: "Please configure your GEMINI_API_KEY in Secrets."
      });
      return;
    }

    // Format tasks for the prompt
    const formattedTasks = (tasks || [])
      .map((t: any) => `- [${t.completed ? "x" : " "}] ${t.title} (${t.priority} priority, tag: ${t.tags?.join(", ") || "none"})`)
      .slice(0, 15)
      .join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are the core artificial focus engine of the personal task manager "Centre of Focus".
      Analyze the user's current productivity snapshot and provide custom laser-focused guidance:
      
      Tasks list:
      ${formattedTasks || "No tasks added yet."}
      
      Current Focus Streak: ${currentStreak || 0} days
      Pomodoro Work Sessions Completed Today: ${pomodoroSessionsToday || 0}
      
      Provide a highly encouraging, modern, and aesthetic insight response including:
      1. One short "Weekly Focus Goal" phrase.
      2. 1-2 bullet points highlighting which PENDING high-impact task the user should tackle *first* and why.
      3. A quick, highly motivating productivity advice customized to their workload.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["weeklyFocus", "priorityRecommendation", "coachingQuote"],
          properties: {
            weeklyFocus: {
              type: Type.STRING,
              description: "A short, elegant 3-5 word mantra representing the main focal direction based on priority items."
            },
            priorityRecommendation: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "1-2 high impact suggestions explaining which specific task to do next and a short strategy tip."
            },
            coachingQuote: {
              type: Type.STRING,
              description: "A highly motivating, original mindfulness or productivity spark tailored to their streak / stats."
            }
          }
        }
      }
    });

    const parsedResult = JSON.parse(response.text?.trim() || "{}");
    res.json(parsedResult);
  } catch (error: any) {
    console.error("AI Coach Error:", error);
    res.status(500).json({ error: "Failed to generate focus analytics", details: error.message });
  }
});

// Setup server and live-refresh / middleware integration
async function main() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite Development Server Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static production assets from /dist...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Centre of Focus Server] Running on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error("Fatal Server Startup Error:", err);
});
