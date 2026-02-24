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
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "Missing DEEPSEEK_API_KEY in .env"
      });
    }

    const isOpenRouterKey = apiKey.startsWith("sk-or-v1");
    const url = isOpenRouterKey
      ? "https://openrouter.ai/api/v1/chat/completions"
      : "https://api.deepseek.com/v1/chat/completions";
    const payload = {
      model: isOpenRouterKey ? "deepseek/deepseek-chat" : "deepseek-chat",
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
