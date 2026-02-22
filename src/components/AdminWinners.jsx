// src/pages/AdminWinners.jsx
import React, { useEffect, useState, useMemo } from "react";
import {
  Box,
  Typography,
  IconButton,
  Paper,
  Stack,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Avatar,
  Chip,
  Tooltip,
  Container,
  Button,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import EmailIcon from "@mui/icons-material/Email";
import PaymentIcon from "@mui/icons-material/Payment";
import RefreshIcon from "@mui/icons-material/Refresh";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import SearchIcon from "@mui/icons-material/Search";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import api from "../api";
import { useNavigate } from "react-router-dom";

/* helper */
const formatINR = (v) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(v || 0));

const getStatusColor = (s) => {
  const status = String(s || "").toLowerCase();
  if (status === "paid") return "success";
  if (status === "delivered") return "info";
  if (status === "pending") return "warning";
  if (status === "closed") return "error";
  return "default";
};

export default function AdminWinners() {
  const [loading, setLoading] = useState(true);
  const [winners, setWinners] = useState([]);
  const [doing, setDoing] = useState({});

  /* 🔍 filters */
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const navigate = useNavigate();

  useEffect(() => {
    fetchWinners();
    // eslint-disable-next-line
  }, []);

  async function fetchWinners() {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/winners");
      const data = Array.isArray(res.data)
        ? res.data
        : res.data?.winners ?? [];
      setWinners(data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load winners");
      setWinners([]);
    } finally {
      setLoading(false);
    }
  }

  /* Filter Logic */
  const filteredWinners = useMemo(() => {
    let list = [...winners];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((w) => {
        const pName = w.pname?.toLowerCase() || "";
        const wName = (w.winner?.userName || w.winner?.userId?.FullName || "").toLowerCase();
        const wEmail = (w.winner?.userId?.Email || "").toLowerCase();
        return pName.includes(q) || wName.includes(q) || wEmail.includes(q);
      });
    }

    if (statusFilter !== "all") {
      list = list.filter((w) =>
        String(w.status || "pending").toLowerCase() === statusFilter.toLowerCase()
      );
    }

    return list;
  }, [winners, search, statusFilter]);

  const markDelivered = async (auctionId) => {
    if (!window.confirm("Mark this auction as Delivered?")) return;
    setDoing(s => ({ ...s, [auctionId]: "delivering" }));
    try {
      await api.post(`/api/admin/auctions/${auctionId}/mark-delivered`);
      setWinners(prev =>
        prev.map(a =>
          a._id === auctionId ? { ...a, status: "Delivered" } : a
        )
      );
      toast.success("Auction marked as delivered");
    } catch {
      toast.error("Failed to mark delivered");
    } finally {
      setDoing(s => ({ ...s, [auctionId]: undefined }));
    }
  };

  const resendWinnerEmail = async (auctionId, opts = { sendPayLink: false }) => {
    const msg = opts.sendPayLink
      ? "Send payment link to winner?"
      : "Resend winner email?";
    if (!window.confirm(msg)) return;

    setDoing(s => ({ ...s, [auctionId]: opts.sendPayLink ? "sendpay" : "resend" }));
    try {
      await api.post(
        `/api/admin/auctions/${auctionId}/resend-winner-email`,
        { sendPayLink: !!opts.sendPayLink }
      );
      toast.success(
        opts.sendPayLink ? "Pay link sent" : "Email resent"
      );
    } catch {
      toast.error("Action failed");
    } finally {
      setDoing(s => ({ ...s, [auctionId]: undefined }));
    }
  };

  const viewAuction = (a) => {
    navigate(`/auctions/${a._id || a.id}`, { state: { auction: a } });
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4, bgcolor: '#fff', minHeight: '100vh' }}>
      <ToastContainer position="top-right" autoClose={2500} />

      {/* HEADER */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 4 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800} color="#1a1c20" sx={{ mb: 0.5 }}>
            Auction Winners
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage winning bids, payments, and delivery status
          </Typography>
        </Box>
        <Button
          startIcon={<RefreshIcon />}
          onClick={fetchWinners}
          variant="outlined"
          sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
        >
          Refresh Data
        </Button>
      </Stack>

      {/* FILTER BAR */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 3,
          borderRadius: 3,
          bgcolor: "#fff",
          boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
          border: "1px solid #f0f0f0"
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          alignItems="center"
        >
          <TextField
            placeholder="Search winner, product, email..."
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ flexGrow: 1 }}
          />

          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Payment Status</InputLabel>
            <Select
              label="Payment Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="pending">Pending Payment</MenuItem>
              <MenuItem value="paid">Paid</MenuItem>
              <MenuItem value="delivered">Delivered</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      {/* DATA TABLE */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 3,
          boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
          border: "1px solid #f0f0f0",
          overflow: "hidden"
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 900 }}>
            <TableHead sx={{ bgcolor: "#F9FAFB" }}>
              <TableRow>
                <TableCell sx={{ color: "#637381", fontWeight: 700, py: 2 }}>Product</TableCell>
                <TableCell sx={{ color: "#637381", fontWeight: 700 }}>Winner Info</TableCell>
                <TableCell sx={{ color: "#637381", fontWeight: 700 }}>Winning Bid</TableCell>
                <TableCell sx={{ color: "#637381", fontWeight: 700 }}>Status</TableCell>
                <TableCell align="right" sx={{ color: "#637381", fontWeight: 700 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && winners.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                    <Typography color="text.secondary">Loading Winners...</Typography>
                  </TableCell>
                </TableRow>
              ) : filteredWinners.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                    <Typography color="text.secondary">No winners found matching filters</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredWinners.map((row) => {
                  const id = row._id || row.id;
                  const img = row.images?.[0]
                    ? `${api.defaults.baseURL}/uploads/${row.images[0]}`
                    : "/placeholder.png";

                  const winner = row.winner ?? {};
                  const user = row.winner?.userId ?? {};
                  const winnerName = winner.userName || user?.FullName || "Unknown";
                  const winnerEmail = user?.Email || "No Email";

                  const isPaid = row.status === "Paid" || row.status === "Delivered";

                  return (
                    <TableRow
                      key={id}
                      hover
                      sx={{
                        "&:last-child td, &:last-child th": { border: 0 },
                        transition: "0.2s"
                      }}
                    >
                      <TableCell>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Avatar
                            src={img}
                            variant="rounded"
                            sx={{ width: 56, height: 56, bgcolor: "#f0f0f0", border: '1px solid #eee' }}
                          />
                          <Box>
                            <Typography variant="subtitle2" fontWeight={700} noWrap sx={{ maxWidth: 200, color: "#212B36" }}>
                              {row.pname}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              ID: {id.slice(-6).toUpperCase()}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar sx={{ width: 32, height: 32, bgcolor: '#eda' }}>
                            {winnerName.charAt(0)}
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle2" fontWeight={600}>
                              {winnerName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                              {winnerEmail}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                          {formatINR(winner.amount || row.currentBid || 0)}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={row.status || "Pending"}
                          size="small"
                          color={getStatusColor(row.status)}
                          sx={{
                            fontWeight: 700,
                            borderRadius: 1,
                            textTransform: 'capitalize',
                            height: 24,
                            px: 1,
                            fontSize: '0.75rem'
                          }}
                        />
                      </TableCell>

                      <TableCell align="right">
                        <Stack direction="row" justifyContent="flex-end" spacing={1}>
                          <Tooltip title="View Auction">
                            <IconButton onClick={() => viewAuction(row)} size="small" sx={{ color: '#637381' }}>
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title={isPaid ? "Payment Complete" : "Resend Payment Reminder"}>
                            <span style={{ display: 'inline-block' }}> {/* Tooltip wrapper for disabled button */}
                              <IconButton
                                onClick={() => resendWinnerEmail(id, { sendPayLink: false })}
                                size="small"
                                disabled={doing[id] === "resend" || isPaid}
                                sx={{ color: '#637381' }}
                              >
                                <EmailIcon fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>

                          <Tooltip title={isPaid ? "Paid" : "Send Payment Link"}>
                            <span style={{ display: 'inline-block' }}>
                              <IconButton
                                onClick={() => resendWinnerEmail(id, { sendPayLink: true })}
                                size="small"
                                color="secondary"
                                disabled={!user?.Email || doing[id] === "sendpay" || isPaid}
                              >
                                <PaymentIcon fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>

                          {/* Delivery Action */}
                          {row.status === "Paid" && (
                            <Tooltip title="Mark Delivered">
                              <IconButton
                                onClick={() => markDelivered(id)}
                                size="small"
                                color="success"
                                disabled={doing[id] === "delivering"}
                              >
                                <LocalShippingIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {row.status === "Delivered" && (
                            <Tooltip title="Delivered">
                              <IconButton size="small" disabled>
                                <CheckCircleIcon color="success" fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Paper>
    </Container>
  );
}
