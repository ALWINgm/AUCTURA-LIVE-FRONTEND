import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Stack,
  Avatar,
  TextField,
  Divider
} from "@mui/material";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import PersonIcon from "@mui/icons-material/Person";
import SendIcon from "@mui/icons-material/Send";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api";
import "./styles/SupportChat.css";

/* SESSION */
function getSupportSession() {
  let id = sessionStorage.getItem("supportSession");
  if (!id) {
    id = "support_" + Date.now();
    sessionStorage.setItem("supportSession", id);
  }
  return id;
}

/* Animations */
const bubbleAnim = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1 }
};

export default function SupportChat() {
  const sessionId = useMemo(getSupportSession, []);

  const [user, setUser] = useState(null);
  const userId = user?._id;

  const [messages, setMessages] = useState([
    { from: "ai", text: "Welcome to the Auctura Concierge. I am here to assist you with live bids, secure payments, and any platform inquiries. How may I serve you today?" }
  ]);
  const [input, setInput] = useState("");
  const [botTyping, setBotTyping] = useState(false);

  /* LOAD USER */
  useEffect(() => {
    const raw = sessionStorage.getItem("user");
    if (raw) {
      const parsed = JSON.parse(raw);
      setUser(parsed);
      const name = parsed.FullName || parsed.username || "Friend";
      setMessages([{ from: "ai", text: `Welcome back, ${name}. I am the Auctura Concierge, at your service. How may I assist you with your auctions today?` }]);
    }
  }, []);

  /* HELPER FOR CHIPS */
  const handleQuickAction = (text) => {
    setInput(text);
    // Use the functional version here if we want immediate send
    // or just pass 'text' to a version of sendMessage that accepts it
    triggerBot(text);
  };

  /* SEND MESSAGE */
  const sendMessage = async () => {
    if (!input.trim()) return;
    triggerBot(input.trim());
    setInput("");
  };

  const triggerBot = async (text) => {
    setMessages(prev => [...prev, { from: "user", text }]);
    setBotTyping(true);

    try {
      const res = await api.post("/api/support-bot/chat", {
        userId,
        message: text,
        sessionId
      });

      setMessages(prev => [
        ...prev,
        { from: "ai", text: res.data.reply }
      ]);
    } catch {
      setMessages(prev => [
        ...prev,
        { from: "ai", text: "⚠️ Support service unavailable." }
      ]);
    } finally {
      setBotTyping(false);
    }
  };

  return (
    <Box className="support-page">
      {/* HEADER */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <Box className="support-header">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar className="concierge-avatar">
              <SmartToyIcon sx={{ fontSize: '2rem' }} />
            </Avatar>
            <Box>
              <Typography variant="h5" fontWeight={900} sx={{ letterSpacing: -0.5 }}>
                Auctura Concierge
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <span className="online-indicator" /> Always online • Secure & Private
              </Typography>
            </Box>
          </Box>
        </Box>
      </motion.div>

      <Divider />

      {/* CHAT AREA */}
      <Box className="chat-area">
        <Stack spacing={1.5}>
          <AnimatePresence>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                variants={bubbleAnim}
                initial="hidden"
                animate="visible"
                exit="hidden"
                transition={{ duration: 0.3 }}
              >
                <Box className={`chat-bubble ${m.from}`}>
                  <Avatar className="chat-avatar">
                    {m.from === "ai" ? <SmartToyIcon /> : <PersonIcon />}
                  </Avatar>
                  <Paper className="chat-message">
                    <Typography variant="body2">
                      {m.text}
                    </Typography>
                  </Paper>
                </Box>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing */}
          {botTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <Box className="chat-bubble ai">
                <Avatar className="chat-avatar">
                  <SmartToyIcon />
                </Avatar>
                <Paper className="chat-message typing">
                  <Typography>
                    Support bot is typing...
                  </Typography>
                </Paper>
              </Box>
            </motion.div>
          )}
        </Stack>
      </Box>

      {/* QUICK ACTIONS */}
      <Box className="quick-actions">
        {["My Bids", "How to pay?", "Kerala locations", "Contact Support"].map((q) => (
          <Button
            key={q}
            variant="outlined"
            size="small"
            className="quick-chip"
            onClick={() => handleQuickAction(q)}
          >
            {q}
          </Button>
        ))}
      </Box>

      {/* INPUT */}
      <Box className="chat-input">
        <TextField
          fullWidth
          placeholder="Ask about bids, payments, live auctions..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && sendMessage()}
        />
        <Button
          onClick={sendMessage}
          endIcon={<SendIcon />}
          variant="contained"
        >
          Send
        </Button>
      </Box>
    </Box>
  );
}
