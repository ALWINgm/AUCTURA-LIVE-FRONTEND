import React, { useEffect, useState, useMemo } from "react";
import {
  Box,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  IconButton,
  Button,
  Chip,
  Tabs,
  Tab,
  Paper,
  Stack,
  Checkbox,
  Toolbar,
  Tooltip,
  FormControlLabel
} from "@mui/material";
import "./styles/UserAuctions.css";
import ShareIcon from "@mui/icons-material/Share";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import api from "../api";
import { useNavigate } from "react-router-dom";

/* helper: format INR */
const formatINR = (v) => {
  const n = Number(v || 0);
  if (Number.isNaN(n)) return "₹0";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
};

const toStr = (v) => (v === undefined || v === null ? "" : String(v));
const toLower = (v) => (v ? String(v).toLowerCase() : "");

export default function UserAuctions() {
  const [auctions, setAuctions] = useState([]);
  const [tab, setTab] = useState("live"); // "all" | "live" | "won" | "ended"
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const navigate = useNavigate();

  // detect user and role
  const rawUser = sessionStorage.getItem("user");
  let parsedUser = null;
  try { parsedUser = rawUser ? JSON.parse(rawUser) : null; } catch { parsedUser = null; }
  const detectedUserId = sessionStorage.getItem("userId") ?? parsedUser?._id ?? parsedUser?.id ?? "";
  const detectedUserEmail = parsedUser?.Email ?? parsedUser?.email ?? "";
  const detectedUserName = parsedUser?.FullName ?? parsedUser?.fullName ?? parsedUser?.name ?? "";
  const role = sessionStorage.getItem("role");

  useEffect(() => { fetchAuctions(); }, []); // eslint-disable-line

  const fetchAuctions = async () => {
    setLoading(true);
    try {
      const res = await api.get("/auctions");
      const data = Array.isArray(res.data) ? res.data : (res.data?.auctions ?? []);
      setAuctions(data);
    } catch (err) {
      console.error("fetch auctions error", err);
      setAuctions([]);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- bid helpers (unchanged) ---------- */
  const getBidAmount = (b) => {
    if (!b) return 0;
    const cand = b.amount ?? b.bidAmount ?? b.value ?? b.price ?? b.bid ?? 0;
    const n = Number(cand);
    return Number.isFinite(n) ? n : 0;
  };

  const getBidder = (b) => {
    if (!b) return { id: "", email: "", name: "" };
    const id = toStr(b.userId ?? b.bidderId ?? b.bidUser ?? b.by ?? (b.user && (b.user._id || b.user.id)) ?? "");
    const email = toLower(b.email ?? b.bidderEmail ?? b.bidEmail ?? (b.user && b.user.email) ?? "");
    const name = toLower(b.userName ?? b.bidderName ?? b.name ?? (b.user && (b.user.name || b.user.FullName)) ?? "");
    return { id, email, name };
  };

  const auctionEnded = (a) => {
    const raw = a && (a.auctionEnd ?? a.endTime ?? a.end ?? null);
    if (!raw) return false;
    const t = new Date(raw).getTime();
    if (Number.isNaN(t)) return false;
    return Date.now() >= t;
  };

  const findMaxBid = (a) => {
    const bh = Array.isArray(a?.bidHistory) ? a.bidHistory : [];
    if (!bh.length) return null;
    let maxAmt = -Infinity, maxBid = null;
    for (const b of bh) {
      const amt = getBidAmount(b);
      if (amt > maxAmt) { maxAmt = amt; maxBid = b; }
    }
    if (!maxBid) return null;
    return { amount: maxAmt, bidder: getBidder(maxBid) };
  };

  const userHasBid = (a) => {
    const bh = Array.isArray(a?.bidHistory) ? a.bidHistory : [];
    if (!bh.length) return false;
    const uid = toStr(detectedUserId), uemail = toLower(detectedUserEmail), uname = toLower(detectedUserName);
    for (const b of bh) {
      const bd = getBidder(b);
      if (bd.id && uid && bd.id === uid) return true;
      if (bd.email && uemail && bd.email === uemail) return true;
      if (bd.name && uname && bd.name.includes(uname)) return true;
      try { const raw = JSON.stringify(b).toLowerCase(); if (uemail && raw.includes(uemail)) return true; if (uname && raw.includes(uname)) return true; } catch { }
    }
    return false;
  };

  const userMaxBidAmount = (a) => {
    const bh = Array.isArray(a?.bidHistory) ? a.bidHistory : [];
    const uid = toStr(detectedUserId), uemail = toLower(detectedUserEmail), uname = toLower(detectedUserName);
    let max = -Infinity;
    for (const b of bh) {
      const bd = getBidder(b);
      const isUser = (bd.id && uid && bd.id === uid) || (bd.email && uemail && bd.email === uemail) || (bd.name && uname && bd.name.includes(uname));
      if (isUser) {
        const amt = getBidAmount(b);
        if (amt > max) max = amt;
      }
    }
    return max === -Infinity ? null : max;
  };

  const computeUserStatus = (a) => {
    const ended = auctionEnded(a);
    const uid = toStr(detectedUserId);
    const uemail = toLower(detectedUserEmail);
    const uname = toLower(detectedUserName);

    if (!userHasBid(a)) return null;

    if (ended && a && a.winner) {
      const winId = toStr(a.winner.userId ?? a.winner._id ?? a.winner.id ?? "");
      const winEmail = toLower(a.winner.userEmail ?? a.winner.email ?? (a.winner.user && a.winner.user.email) ?? "");
      const winName = toLower(a.winner.userName ?? a.winner.name ?? "");
      const isWinner = (winId && uid && winId === uid) || (winEmail && uemail && winEmail === uemail) || (winName && uname && winName.includes(uname));
      return isWinner ? "won" : "lost";
    }

    const max = findMaxBid(a);
    if (!max) return null;
    const b = max.bidder;
    const isUser = (b.id && uid && b.id === uid) || (b.email && uemail && b.email === uemail) || (b.name && uname && b.name.includes(uname));

    if (ended) return isUser ? "won" : "lost";
    return isUser ? "winning" : "losing";
  };

  /* ---------- counts & filtered lists (updated to include 'won') ---------- */
  const counts = useMemo(() => {
    const visible = auctions.filter(a => (role === "Admin" ? true : userHasBid(a)));
    return {
      all: visible.length,
      live: visible.filter(a => !auctionEnded(a)).length,
      won: visible.filter(a => computeUserStatus(a) === "won").length,
      ended: visible.filter(a => auctionEnded(a)).length
    };
  }, [auctions, role, detectedUserId, detectedUserEmail, detectedUserName]);

  const filtered = auctions.filter(a => {
    const ended = auctionEnded(a);

    if (role === "Admin") {
      if (tab === "live") return !ended;
      if (tab === "won") return true; // admins see all when they click Won (adjust if you want admin-only behavior)
      if (tab === "ended") return ended;
      return true;
    }

    // non-admin users: only show auctions where they have bid
    if (!userHasBid(a)) return false;

    if (tab === "live") return !ended;

    // NEW: won tab -> only auctions the current user actually won
    if (tab === "won") return computeUserStatus(a) === "won";

    if (tab === "ended") return ended;

    return true;
  });

  /* ---------- admin actions (unchanged) ---------- */
  const toggleSelect = (id) => setSelectedIds(prev => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const selectAllVisible = () => setSelectedIds(prev => {
    const next = new Set(prev);
    const visibleIds = filtered.map(a => a._id || a.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every(id => prev.has(id));
    if (allSelected) visibleIds.forEach(id => next.delete(id)); else visibleIds.forEach(id => next.add(id));
    return next;
  });

  const deleteSelected = async () => {
    if (selectedIds.size === 0) return alert("Select auctions to delete");
    if (!window.confirm(`Delete ${selectedIds.size} auctions?`)) return;
    const ids = Array.from(selectedIds);
    try {
      const results = await Promise.allSettled(ids.map(id => api.delete(`/auctions/${id}`).then(() => id)));
      const succeeded = results.filter(r => r.status === "fulfilled").map(r => r.value);
      setAuctions(prev => prev.filter(a => !succeeded.includes(a._id)));
      setSelectedIds(prev => { const n = new Set(prev); succeeded.forEach(id => n.delete(id)); return n; });
      alert(`Deleted ${succeeded.length} auctions`);
    } catch (err) { console.error(err); alert("Error deleting"); }
  };

  const editSelected = () => {
    if (selectedIds.size !== 1) return alert("Select exactly one to edit");
    const id = Array.from(selectedIds)[0];
    const auction = auctions.find(a => (a._id || a.id) === id);
    if (!auction) return alert("Auction not found");
    navigate(`/update-auction/${id}`, { state: { auction } });
  };

  const deleteOne = async (id) => {
    if (!window.confirm("Delete this auction?")) return;
    try {
      await api.delete(`/auctions/${id}`);
      setAuctions(prev => prev.filter(a => (a._id || a.id) !== id));
      setSelectedIds(prev => { const n = new Set(prev); n.delete(id); return n; });
      alert("Deleted");
    } catch (err) { console.error(err); alert("Error deleting"); }
  };

  const editOne = (a) => navigate(`/update-auction/${a._id}`, { state: { auction: a } });

  if (loading) return <Paper sx={{ p: 4 }}>Loading...</Paper>;

  return (
    <Box className="ua-root" sx={{ px: { xs: 1, md: 0 }, py: 3 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>{counts.live} Live Auctions</Typography>

        : <Box />
      </Stack>

      <Box sx={{ mb: 3 }}>
        <Tabs
          value={tab}
          onChange={(e, v) => setTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            "& .MuiTabs-indicator": { display: "none" },
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.95rem",
              minWidth: "auto",
              px: 3,
              py: 1,
              mr: 1.5,
              borderRadius: "var(--radius-lg)",
              border: "none",
              outline: "none !important",
              backgroundColor: "var(--glass)",
              color: "var(--text-dim)",
              transition: "all 0.2s ease",
              "&.Mui-selected": {
                backgroundColor: "var(--primary)",
                color: "#fff",
                boxShadow: "0 4px 12px var(--primary-glow)",
              },
              "&:hover:not(.Mui-selected)": {
                backgroundColor: "var(--glass-heavy)",
              },
            },
          }}
        >
          <Tab value="all" label={`All (${counts.all})`} />
          <Tab value="live" label={`Live (${counts.live})`} />
          <Tab value="won" label={`Won (${counts.won})`} />
        </Tabs>
      </Box>

      {filtered.length === 0 ? (
        <Paper sx={{ p: 4 }}><Typography>No auctions found</Typography></Paper>
      ) : (
        <Grid container spacing={3} className="ua-grid">
          {filtered.map(a => {
            const id = a._id || a.id;
            const img = a?.images?.[0] ? `${api.defaults.baseURL}/uploads/${a.images[0]}` : "/mnt/data/file_0000000013247209863154a6c8cd5df8.png";
            const ended = auctionEnded(a);

            // USER-LEVEL status: winning/losing/won/lost/null
            const userStatus = computeUserStatus(a);
            const bidCount = Array.isArray(a?.bidHistory) ? a.bidHistory.length : 0;
            const userMax = userMaxBidAmount(a);
            const isWinner = userStatus === "won";
            let chipLabel = null, chipColor = "default";
            if (userStatus === "winning") { chipLabel = "Winning"; chipColor = "success"; }
            else if (userStatus === "losing") { chipLabel = "Losing"; chipColor = "error"; }
            else if (userStatus === "won") { chipLabel = "Won"; chipColor = "success"; }
            else if (userStatus === "lost") { chipLabel = "Lost"; chipColor = "error"; }

            // backend/payment status
            const backendStatus = a.status || (a.payment && a.payment.status) || ""; // PendingPayment / Paid / Delivered / etc
            const payment = a.payment || {};

            return (
              <Grid item xs={12} sm={6} md={3} lg={2.4} key={id}>
                <Card
                  className={`ua-card ${isWinner ? "ua-winner-highlight" : ""}`}
                  sx={{
                    minHeight: 400,
                    display: "flex",
                    flexDirection: "column",
                    borderRadius: "var(--radius-md)",
                    background: "var(--bg-card)",
                    color: "var(--text-main)",
                    cursor: "pointer",
                    position: "relative",
                    transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                    animation: 'fadeInUp 0.5s ease-out',
                    border: '1px solid var(--glass-border)',
                    '&:hover': { transform: 'translateY(-8px)', boxShadow: '0 12px 24px rgba(0,0,0,0.1)' },
                    '@keyframes fadeInUp': {
                      '0%': { opacity: 0, transform: 'translateY(20px)' },
                      '100%': { opacity: 1, transform: 'translateY(0)' }
                    }
                  }}
                  onClick={() => {
                    // if the current user is the winner (and not an admin), go straight to the Pay Now page
                    if (role !== "Admin" && isWinner) {
                      navigate(`/you-won/${id}`, { state: { auction: a } });
                    } else {
                      navigate(`/auctions/${id}`, { state: { auction: a } });
                    }
                  }}
                >
                  {/* Winner ribbon */}
                  {isWinner && (
                    <div className="ua-winner-ribbon" aria-hidden>YOU WON</div>
                  )}



                  <CardMedia component="img" image={img} alt={a.pname} className="ua-media" />

                  <CardContent className="ua-content">
                    <Typography variant="subtitle1" className="ua-title">{a.pname}</Typography>
                    <Typography variant="body2" className="ua-location">{a.location || a.city || ""}</Typography>

                    <Box className="ua-price-row" sx={{ mt: 1 }}>
                      <Typography className="ua-price">{formatINR(a.currentBid ?? a.startingPrice ?? a.startPrice ?? 0)}</Typography>
                      {chipLabel ? <Chip label={chipLabel} color={chipColor} size="small" className="ua-chip-small" /> : <Chip label={ended ? "Ended" : "Live"} size="small" className="ua-chip-small" />}
                    </Box>

                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                      Time Left: {(() => {
                        const raw = a?.auctionEnd ?? a?.endTime ?? a?.end ?? null;
                        if (!raw) return "TBA";
                        const diff = new Date(raw).getTime() - Date.now();
                        if (diff <= 0) return <span style={{ color: "#666" }}>Ended</span>;
                        const h = Math.floor(diff / 3600000);
                        const m = Math.floor((diff % 3600000) / 60000);
                        const color = diff <= 3600000 ? "#d32f2f" : "#16a34a";
                        return <span style={{ color, fontWeight: 700 }}>{h}h {m}m</span>;
                      })()}
                    </Typography>

                    <Box className="ua-bottom" sx={{ mt: "auto" }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              const url = `${window.location.origin}/auctions/${id}`;
                              if (navigator.share) navigator.share({ title: a.pname, url }).catch(() => { });
                              else { navigator.clipboard?.writeText(url); alert("Link copied"); }
                            }}
                            aria-label="share"
                          >
                            <ShareIcon fontSize="small" />
                          </IconButton>
                          <Typography variant="caption" color="text.secondary">
                            Bids: {bidCount}
                          </Typography>
                        </Box>

                        {userMax !== null && (
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                            Your Max: {formatINR(userMax)}
                          </Typography>
                        )}
                      </Box>

                      {(isWinner || role === "Admin") && (
                        <Box sx={{ mt: 2, p: 1.5, bgcolor: '#f8f9fa', borderRadius: 2, border: '1px solid #eee' }}>
                          <Stack spacing={1}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Typography variant="caption" sx={{ fontWeight: 700, color: '#666' }}>PAYMENT STATUS</Typography>
                              <Chip
                                label={backendStatus === "Paid" ? "PAID" : backendStatus === "PendingPayment" ? "PENDING" : "AWAITING PAYMENT"}
                                size="small"
                                color={backendStatus === "Paid" ? "success" : "warning"}
                                sx={{ fontWeight: 800, fontSize: '0.65rem', height: 20 }}
                              />
                            </Box>

                            {a.category !== "Property Auctions" && (
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: '#666' }}>DELIVERY STATUS</Typography>
                                <Chip
                                  label={a.delivery?.status?.toUpperCase() || (a.delivery?.type ? "PENDING" : "NOT SELECTED")}
                                  size="small"
                                  color={a.delivery?.status === "Delivered" ? "primary" : "info"}
                                  sx={{ fontWeight: 800, fontSize: '0.65rem', height: 20 }}
                                />
                              </Box>
                            )}

                            {payment && (payment.amountPaid || payment.balanceDue) && (
                              <Typography variant="caption" sx={{ fontSize: '0.65rem', color: '#888', textAlign: 'right', display: 'block', mt: 0.5 }}>
                                Paid: {formatINR(payment.amountPaid)} | Bal: {formatINR(payment.balanceDue)}
                              </Typography>
                            )}
                          </Stack>
                        </Box>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
}
