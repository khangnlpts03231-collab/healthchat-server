const path = require("path");
const dotenv = require("dotenv");
const express = require("express");
const cors = require("cors");
const axios = require("axios");

dotenv.config({ path: path.resolve(__dirname, ".env") });
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Health Chat Server is running 🚀");
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/chat", async (req, res) => {
  try {
    const deepseekKey = (process.env.DEEPSEEK_API_KEY || "").trim();
    const openrouterKey = (process.env.OPENROUTER_API_KEY || "").trim();
    const apiKey = (openrouterKey || deepseekKey).trim();

    if (!apiKey) {
      return res.status(500).json({
        error: "Missing API key in .env",
        details: "Set DEEPSEEK_API_KEY or OPENROUTER_API_KEY"
      });
    }

    const isOpenRouterKey = !!openrouterKey || apiKey.startsWith("sk-or-v1");
    const url = isOpenRouterKey
      ? "https://openrouter.ai/api/v1/chat/completions"
      : "https://api.deepseek.com/v1/chat/completions";
    const payload = {
      model: isOpenRouterKey
        ? (process.env.OPENROUTER_MODEL || "deepseek/deepseek-chat")
        : (process.env.DEEPSEEK_MODEL || "deepseek-chat"),
      messages: req.body.messages
    };
    const headers = isOpenRouterKey
      ? {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": req.headers.origin || "http://localhost",
          "X-Title": "HealthChat"
        }
      : {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        };

    const response = await axios.post(
      url,
      payload,
      { headers }
    );

    res.json(response.data);
  } catch (error) {
    const upstreamStatus = error.response?.status || 500;
    const upstreamData = error.response?.data;
    console.error("DeepSeek API error:", upstreamStatus, upstreamData || error.message);
    res.status(upstreamStatus).json({
      error: "API Error",
      details: upstreamData || error.message
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server chạy ở http://localhost:${PORT}`);
});
