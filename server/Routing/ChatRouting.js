const express = require("express");
const router = express.Router();
const { GoogleGenAI } = require("@google/genai");
const Message = require("../Schema/messageSchema");

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// GET /api/messages/:userId - Load ONLY this user's messages
router.get("/messages/:userId", async (req, res) => {
  try {
    const messages = await Message.find({ userId: req.params.userId }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

// POST /api/chat - Save & generate reply scoped to userId
router.post("/chat", async (req, res) => {
  try {
    const { userId, prompt } = req.body;
    if (!userId || !prompt) {
      return res.status(400).json({ error: "userId and prompt are required" });
    }

    // 1. Save user message under this userId
    await Message.create({ userId, role: "user", text: prompt });

    // 2. Fetch ONLY this user's recent messages for Gemini context
    const history = await Message.find({ userId }).sort({ createdAt: 1 }).limit(20);
    const formattedContents = history.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    }));

    // 3. Generate Gemini reply
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: formattedContents,
    });

    // 4. Save bot reply under this userId
    const botMessage = await Message.create({
      userId,
      role: "model",
      text: response.text,
    });

    res.json(botMessage);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate response" });
  }
});

module.exports = router;
