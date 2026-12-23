import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import { Bot, Send, Sun, Moon, LogOut, Copy, Check, FileTextSparkles } from "lucide-react";
import "./Chat.css";

const API_URL = "https://ai-chatbot-using-mern-fullstack.onrender.com/api";

const STARTER_PROMPTS = [
  "Give me 3 creative MERN project ideas",
  "Explain async/await in JavaScript simply",
  "Write a short motivational quote",
  "Help me brainstorm a workout routine",
];

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("theme") === "dark");
  const [copiedIdx, setCopiedIdx] = useState(null);
  const bottomRef = useRef(null);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  // 1. Load ONLY the logged-in user's messages
  useEffect(() => {
    if (!user?.id) {
      navigate("/login");
      return;
    }

    axios
      .get(`${API_URL}/messages/${user.id}`)
      .then((res) => setMessages(res.data))
      .catch((err) => console.error("Error loading messages:", err));
  }, [user?.id]);

  // 2. Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // 3. Send message tagged with user.id
  const sendMessage = async (promptText) => {
    if (!promptText.trim() || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: promptText }]);
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/chat`, {
        userId: user.id,
        prompt: promptText,
      });
      setMessages((prev) => [...prev, res.data]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        { role: "model", text: "Error getting response from server." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  };

  const handleLogout = () => {
    setMessages([]);
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className={`chat-page ${darkMode ? "dark" : ""}`}>
      <div className="chat-wrapper">
        {/* Header */}
        <div className="chat-header">
          <div className="chat-brand">
            <div className="chat-logo-badge">
              <Bot size={20} />
            </div>
            <div>
              <h3>Chat Bot</h3>
              <span className="chat-status">● Online</span>
            </div>
          </div>

          <div className="chat-header-actions">
            {user?.name && <span className="chat-username">{user.name}</span>}
            <button
              type="button"
              className="chat-icon-btn"
              onClick={toggleTheme}
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button type="button" className="chat-logout-btn" onClick={handleLogout}>
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>

        {/* Message Feed */}
        <div className="chat-messages">
          {messages.length === 0 && !loading ? (
            <div className="chat-empty">
              <div className="chat-empty-icon">
                <FileTextSparkles />
              </div>
              <h4>How can I help you today?</h4>
              <p>Choose a suggestion below or type your own prompt.</p>
              <div className="chat-starters">
                {STARTER_PROMPTS.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="chat-starter-chip"
                    onClick={() => sendMessage(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={msg._id || idx} className={`chat-row ${msg.role}`}>
                {msg.role === "model" && (
                  <div className="chat-avatar">
                    <Bot size={17} />
                  </div>
                )}

                <div className="chat-bubble-wrap">
                  <div className="chat-bubble">
                    {msg.role === "model" ? (
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                    ) : (
                      msg.text
                    )}
                  </div>

                  {msg.role === "model" && (
                    <button
                      type="button"
                      className="chat-copy-btn"
                      onClick={() => handleCopy(msg.text, idx)}
                    >
                      {copiedIdx === idx ? (
                        <>
                          <Check size={13} /> Copied
                        </>
                      ) : (
                        <>
                          <Copy size={13} /> Copy
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="chat-row model">
              <div className="chat-avatar">
                <Bot size={17} />
              </div>
              <div className="chat-typing">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Bar */}
        <form
          className="chat-input-area"
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
        >
          <div className="chat-input-pill">
            <textarea
              rows={1}
              placeholder="Ask AI anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
            />
            <button
              type="submit"
              className="chat-send-btn"
              disabled={loading || !input.trim()}
            >
              <Send size={17} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
