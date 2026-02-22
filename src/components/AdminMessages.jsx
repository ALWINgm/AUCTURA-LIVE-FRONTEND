import React, { useEffect, useState } from "react";
import {
    Box,
    Typography,
    Card,
    CardContent,
    Chip,
    Button,
    TextField,
    Stack,
    Divider,
    Paper,
    Container,
    Avatar,
    Select,
    MenuItem,
    FormControl,
    InputLabel
} from "@mui/material";
import { motion } from "framer-motion";
import api from "../api";
import SendIcon from "@mui/icons-material/Send";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { toast, ToastContainer } from "react-toastify";

export default function AdminMessages() {
    const [messages, setMessages] = useState([]);
    const [replyText, setReplyText] = useState("");
    const [selectedMsgId, setSelectedMsgId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    useEffect(() => {
        fetchMessages();
    }, []);

    const fetchMessages = async () => {
        try {
            const res = await api.get("/api/support/messages");
            setMessages(res.data);
        } catch (err) {
            console.error("Failed to load messages", err);
        }
    };

    const handleReply = async (id) => {
        if (!replyText.trim()) return;

        try {
            await api.post("/api/support/reply", { id, replyMessage: replyText });
            toast.success("Reply sent successfully!");
            setReplyText("");
            setSelectedMsgId(null);
            fetchMessages(); // Refresh
        } catch (err) {
            toast.error("Failed to send reply");
        }
    };

    const filteredMessages = messages.filter(msg => {
        const matchesSearch = (
            (msg.subject || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (msg.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (msg.email || "").toLowerCase().includes(searchTerm.toLowerCase())
        );
        const matchesStatus = statusFilter === "All" || msg.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <Container maxWidth="xl" sx={{ py: 6, bgcolor: '#fff', minHeight: '100vh' }}>
            <ToastContainer />
            <Typography variant="h4" fontWeight={900} gutterBottom sx={{ mb: 4, color: '#1a1c20' }}>
                User Inquiries & Complaints
            </Typography>
            {/* ... rest of the component content ... */}

            <Paper sx={{ p: 2, mb: 4, borderRadius: 2 }}>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                    <TextField
                        fullWidth
                        placeholder="Search by name, email, or subject..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        size="small"
                    />
                    <FormControl size="small" sx={{ minWidth: 200 }}>
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={statusFilter}
                            label="Status"
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <MenuItem value="All">All Status</MenuItem>
                            <MenuItem value="New">New</MenuItem>
                            <MenuItem value="Replied">Replied</MenuItem>
                        </Select>
                    </FormControl>
                </Stack>
            </Paper>

            <Stack spacing={3}>
                {filteredMessages.length === 0 ? (
                    <Paper sx={{ p: 4, textAlign: 'center' }}>
                        <Typography color="textSecondary">No messages found.</Typography>
                    </Paper>
                ) : (
                    filteredMessages.map((msg) => (
                        <Card
                            key={msg._id}
                            component={motion.div}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            sx={{
                                borderRadius: 4,
                                boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
                                borderLeft: msg.status === 'New' ? '6px solid #2196f3' : '6px solid #4caf50'
                            }}
                        >
                            <CardContent sx={{ p: 3 }}>
                                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                                    <Box>
                                        <Typography variant="h6" fontWeight="bold">
                                            {msg.subject || "No Subject"}
                                        </Typography>
                                        <Stack direction="row" spacing={1} sx={{ mt: 0.5, mb: 1 }}>
                                            <Typography variant="body2" color="textSecondary">
                                                From: <b>{msg.name}</b> ({msg.email})
                                            </Typography>
                                            <Typography variant="body2" color="textSecondary">•</Typography>
                                            <Typography variant="body2" color="textSecondary">
                                                {new Date(msg.createdAt).toLocaleString()}
                                            </Typography>
                                        </Stack>
                                    </Box>
                                    <Chip
                                        label={msg.status}
                                        color={msg.status === "New" ? "primary" : "success"}
                                        size="small"
                                        sx={{ borderRadius: 1 }}
                                    />
                                </Stack>

                                <Paper sx={{ p: 2, bgcolor: "#f8f9fa", borderRadius: 2, mt: 1 }}>
                                    <Typography variant="body1">{msg.message}</Typography>
                                </Paper>

                                {msg.reply && (
                                    <Box sx={{ mt: 2, pl: 2, borderLeft: "3px solid #4caf50" }}>
                                        <Typography variant="caption" fontWeight="bold" color="success.main">
                                            Replied:
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {msg.reply}
                                        </Typography>
                                    </Box>
                                )}

                                {msg.status === "New" && (
                                    <Box sx={{ mt: 2 }}>
                                        {selectedMsgId === msg._id ? (
                                            <Box>
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    placeholder="Type your reply here..."
                                                    value={replyText}
                                                    onChange={(e) => setReplyText(e.target.value)}
                                                    sx={{ bgcolor: "#fff", mb: 1 }}
                                                />
                                                <Stack direction="row" spacing={1} justifyContent="flex-end">
                                                    <Button onClick={() => setSelectedMsgId(null)} color="inherit">Cancel</Button>
                                                    <Button
                                                        variant="contained"
                                                        endIcon={<SendIcon />}
                                                        onClick={() => handleReply(msg._id)}
                                                    >
                                                        Send Reply
                                                    </Button>
                                                </Stack>
                                            </Box>
                                        ) : (
                                            <Button
                                                variant="outlined"
                                                size="small"
                                                onClick={() => {
                                                    setSelectedMsgId(msg._id);
                                                    setReplyText("");
                                                }}
                                            >
                                                Reply to User
                                            </Button>
                                        )}
                                    </Box>
                                )}
                            </CardContent>
                        </Card>
                    ))
                )}
            </Stack>
        </Container>
    );
}
