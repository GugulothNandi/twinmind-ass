import express from "express";
import cors from "cors";
import multer from "multer";
import axios from "axios";
import FormData from "form-data";

import { suggestionPrompt, detailPrompt, chatPrompt } from "./prompts.js";

const app = express();

app.use(cors());
app.use(express.json());

const upload = multer();

async function groq(apiKey, prompt) {
  const response = await axios.post(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      model: "openai/gpt-oss-120b",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.4,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    },
  );

  return response.data.choices[0].message.content;
}

app.post("/transcribe", upload.single("audio"), async (req, res) => {
  try {
    const apiKey = req.headers["x-api-key"];

    const form = new FormData();

    form.append("file", req.file.buffer, "audio.webm");

    form.append("model", "whisper-large-v3");

    const result = await axios.post(
      "https://api.groq.com/openai/v1/audio/transcriptions",
      form,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          ...form.getHeaders(),
        },
      },
    );

    res.json({
      transcript: result.data.text,
    });
  } catch (e) {
    console.error(e.response?.data || e.message);

    res.status(500).json({
      error: "transcription failed",
    });
  }
});

app.post("/suggestions", async (req, res) => {
  try {
    const { apiKey, transcript } = req.body;

    const raw = await groq(apiKey, suggestionPrompt(transcript));

    // In case model wraps json in markdown
    const cleaned = raw
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    res.json(JSON.parse(cleaned));
  } catch (e) {
    console.error(e.response?.data || e.message);

    res.status(500).json({
      error: "suggestions failed",
    });
  }
});

app.post("/expand", async (req, res) => {
  try {
    const { apiKey, suggestion, transcript } = req.body;

    const answer = await groq(apiKey, detailPrompt(suggestion, transcript));

    res.json({
      answer,
    });
  } catch (e) {
    console.error(e.response?.data || e.message);

    res.status(500).json({
      error: "expand failed",
    });
  }
});

app.post("/chat", async (req, res) => {
  try {
    const { apiKey, message, history, transcript } = req.body;

    const answer = await groq(apiKey, chatPrompt(history, message, transcript));

    res.json({
      answer,
    });
  } catch (e) {
    console.error(e.response?.data || e.message);

    res.status(500).json({
      error: "chat failed",
    });
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
