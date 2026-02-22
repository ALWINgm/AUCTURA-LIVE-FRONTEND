import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Box, Grid, Typography, Button, Table, TableHead, TableRow,
  TableCell, TableBody, Avatar, Stack, IconButton, Chip,
  LinearProgress, Container
} from "@mui/material";
import {
  TrendingUp, Refresh,
  AttachMoney, People, Gavel, LocalShipping,
  LightMode, FilterList
} from "@mui/icons-material";
import api from "../api";
import { motion } from "framer-motion";
import {
  XAxis, YAxis, Tooltip, CartesianGrid, Legend,
  PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area
} from "recharts";

// --- CONSTANTS ---
const COLORS = [
  "#00F2FF", "#7B61FF", "#FF007A", "#FFD700", "#00E676", "#FF9100", "#D500F9", "#2979FF", "#FF3D00", "#1DE9B6", "#FFC400"
];
const PODIUM_COLORS = ["#FFD700", "#C0C0C0", "#CD7F32"];

// Glass Card
const GlassCard = ({ children, sx, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
    style={{ height: "100%" }}
  >
    <Box
      sx={{
        p: 3,
        height: "100%",
        borderRadius: 4,
        background: "rgba(30,41,59,0.4)",
        backdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
        color: "#fff",
        ...sx,
      }}
    >
      {children}
    </Box>
  </motion.div>
);

export default function AdminCommandCenter() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [pro, setPro] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [userTab, setUserTab] = useState("partners"); // "partners" | "users"
  const [days, setDays] = useState(30);

  useEffect(() => {
    loadAll();
  }, [days]);

  async function loadAll() {
    setLoading(true);
    try {
      const basic = await api.get("/api/admin/analytics");
      const advanced = await api.get(`/api/admin/analytics/advanced?days=${days}`);

      setStats(basic.data);
      setPro(advanced.data);
      setTrendData(advanced.data.trendData || []);
      setCategoryData(
        (basic.data.categoryChart || []).map((item) => ({
          name: item._id,
          value: item.value,
        }))
      );

      try {
        const usersRes = await api.get("/api/users");
        if (usersRes.data && usersRes.data.users) {
          setAllUsers(usersRes.data.users);
        }
      } catch (uErr) {
        console.warn("User fetch failed", uErr);
      }

    } catch (err) {
      console.error("Analytics load failed:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#020617", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <LinearProgress sx={{ width: "20%" }} />
    </Box>
  );

  if (!stats || !pro) return null;

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#020617", color: "#fff", pb: 8 }}>
      <Container maxWidth={false} sx={{ mt: 4, px: { xs: 2, sm: 3, md: 4 } }}>
        {/* --- NAVBAR --- */}
        <Box sx={{
          p: 3,
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          backdropFilter: "blur(10px)",
          position: "sticky",
          top: 0,
          zIndex: 100
        }}>
          <Container maxWidth="xl">
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="h5" fontWeight={800} sx={{ background: "linear-gradient(90deg, #fff, #94a3b8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  COMMAND CENTER
                </Typography>
                <Stack direction="row" alignItems="center" gap={1}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#00F2FF", boxShadow: "0 0 10px #00F2FF" }} />
                  <Typography variant="caption" color="rgba(255,255,255,0.6)">System Online • Updated just now</Typography>
                </Stack>
              </Box>

              <Stack direction="row" spacing={2} alignItems="center">
                <Stack direction="row" bgcolor="rgba(255,255,255,0.05)" borderRadius={3} p={0.5}>
                  {[7, 30, 90].map(d => (
                    <Button
                      key={d}
                      size="small"
                      onClick={() => setDays(d)}
                      sx={{
                        borderRadius: 2.5,
                        color: days === d ? "#000" : "#94a3b8",
                        bgcolor: days === d ? "#00F2FF" : "transparent",
                        fontWeight: days === d ? 700 : 400,
                        "&:hover": { bgcolor: days === d ? "#00c4cf" : "rgba(255,255,255,0.05)" }
                      }}
                    >
                      {d}D
                    </Button>
                  ))}
                </Stack>
                <IconButton onClick={loadAll} sx={{ color: "#00F2FF", bgcolor: "rgba(0, 242, 255, 0.1)" }}>
                  <Refresh />
                </IconButton>
              </Stack>
            </Stack>
          </Container>
        </Box>
        {/* TOP STAT CARDS */}
        <Grid container spacing={3} mb={8}>
          {[
            { label: "Total Revenue", value: `₹${stats.totalRevenue.toLocaleString()}`, icon: <AttachMoney />, color: "#00F2FF" },
            { label: "Total Auctions", value: stats.totalAuctions, icon: <Gavel />, color: "#7B61FF" },
            { label: "Active Users", value: stats.activeUsers, icon: <People />, color: "#FF007A" },
            { label: "Partners", value: stats.partners, icon: <LocalShipping />, color: "#FFD700" },
            { label: "Active Officers", value: stats.officers || 0, icon: <Gavel />, color: "#00E676" }
          ].map((item, i) => (
            <Grid item xs={12} sm={6} md={2.4} key={i}>
              <GlassCard delay={i * 0.1}>
                <Stack direction="row" justifyContent="space-between">
                  <Box sx={{ color: item.color }}>{item.icon}</Box>
                  <Chip icon={<TrendingUp />} label="Live" color="success" size="small" />
                </Stack>
                <Typography variant="h4" fontWeight={800}>{item.value}</Typography>
                <Typography color="gray">{item.label}</Typography>
              </GlassCard>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={3} rowSpacing={8}>

          {/* REVENUE AREA CHART */}
          <Grid item xs={12} lg={8}>
            <GlassCard>
              <Typography variant="h6" fontWeight={700}>Revenue Analytics</Typography>
              <Box sx={{ height: 320, width: 1000, mt: 2 }}>
                <ResponsiveContainer>
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00F2FF" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#00F2FF" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="name" />
                    <YAxis tickFormatter={(v) => `₹${v / 1000}k`} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#00F2FF"
                      fill="url(#rev)"
                      strokeWidth={3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </GlassCard>
          </Grid>

          <Grid item xs={12} lg={4}>
            <GlassCard>
              <Typography variant="h6" fontWeight={700}>
                Category Split
              </Typography>

              {/* BIGGER CONTAINER */}
              <Box sx={{ height: 420, width: 300, mt: 2 }}>
                <ResponsiveContainer>
                  <PieChart >
                    <Pie
                      data={categoryData}
                      innerRadius={80}
                      outerRadius={150}   // <- BIG PIE
                      dataKey="value"
                    >
                      {categoryData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                    <Legend iconType="circle" layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: "20px" }} />
                  </PieChart>
                </ResponsiveContainer>

                {/* Center text */}
                <Box
                  sx={{
                    position: "absolute",
                    top: "45%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    textAlign: "center"
                  }}
                >
                  <Typography variant="h4" fontWeight={800}>
                    {stats.totalAuctions}
                  </Typography>
                  <Typography variant="caption" color="gray">
                    Items
                  </Typography>
                </Box>
              </Box>
            </GlassCard>
          </Grid>



          {/* --- PODIUM & AI --- */}
          <Grid item xs={12} md={5}>
            <Stack spacing={3}>
              <GlassCard delay={0.7} sx={{ minHeight: 450, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>🏆 Top bidder</Typography>
                <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2, mt: 4 }}>
                  {[pro.topBidders[1], pro.topBidders[0], pro.topBidders[2]].map((bidder, i) => {
                    if (!bidder) return null;
                    const isFirst = i === 1;
                    const place = isFirst ? 0 : i === 0 ? 1 : 2;
                    const height = isFirst ? 160 : i === 0 ? 120 : 100;

                    return (
                      <motion.div key={i} initial={{ height: 0 }} animate={{ height: "auto" }} transition={{ delay: 0.8 + (i * 0.1) }}>
                        <Stack alignItems="center">
                          <Avatar
                            sx={{
                              width: isFirst ? 80 : 60, height: isFirst ? 80 : 60, mb: 2,
                              border: `3px solid ${PODIUM_COLORS[place]}`,
                              boxShadow: `0 0 20px ${PODIUM_COLORS[place]}80`,
                              bgcolor: "#1e293b", fontWeight: 900
                            }}
                          >
                            {bidder._id.substring(0, 2).toUpperCase()}
                          </Avatar>
                          <Typography fontWeight={700} fontSize={isFirst ? 16 : 14} color="#fff">
                            {bidder._id}
                          </Typography>
                          <Typography variant="caption" color="rgba(255,255,255,0.5)" mb={1}>
                            ₹{(bidder.totalSpent / 1000).toFixed(1)}k
                          </Typography>
                          <Box sx={{
                            width: isFirst ? 90 : 70, height: height,
                            background: `linear-gradient(180deg, ${PODIUM_COLORS[place]}44 0%, rgba(0,0,0,0) 100%)`,
                            borderRadius: "12px 12px 0 0", borderTop: `4px solid ${PODIUM_COLORS[place]}`,
                            display: 'flex', justifyContent: 'center', pt: 2
                          }}>
                            <Typography fontWeight={900} variant="h3" color={PODIUM_COLORS[place]} sx={{ opacity: 0.5 }}>
                              {place + 1}
                            </Typography>
                          </Box>
                        </Stack>
                      </motion.div>
                    )
                  })}
                </Box>
              </GlassCard>

              <GlassCard delay={0.6} sx={{ background: "linear-gradient(135deg, rgba(123, 97, 255, 0.15), rgba(30, 41, 59, 0.4))" }}>
                <Stack direction="row" gap={1} alignItems="center" mb={2}>
                  <Box sx={{ bgcolor: "#7B61FF", borderRadius: 1, p: 0.5 }}><LightMode sx={{ fontSize: 16 }} /></Box>
                  <Typography variant="h6" fontWeight={700}>AI Intelligence</Typography>
                </Stack>
                <Stack spacing={2}>
                  {pro.aiInsights.map((insight, idx) => (
                    <Box key={idx} sx={{ p: 1.5, borderRadius: 2, bgcolor: "rgba(255,255,255,0.03)", borderLeft: "3px solid #7B61FF" }}>
                      <Typography variant="body2" color="rgba(255,255,255,0.8)">{insight}</Typography>
                    </Box>
                  ))}
                </Stack>
              </GlassCard>
            </Stack>
          </Grid>

          {/* --- LEDGER --- */}
          <Grid item xs={12} md={7}>
            <GlassCard delay={0.8} sx={{ minHeight: 450 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h6" fontWeight={700}>Detailed Ledger</Typography>
                <Button startIcon={<FilterList />} size="small" sx={{ color: "rgba(255,255,255,0.5)" }}>Filter</Button>
              </Stack>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ color: "#94a3b8", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>RANK</TableCell>
                    <TableCell sx={{ color: "#94a3b8", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>USER ID</TableCell>
                    <TableCell align="right" sx={{ color: "#94a3b8", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>TOTAL SPENT</TableCell>
                    <TableCell align="right" sx={{ color: "#94a3b8", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>STATUS</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pro.topBidders.map((b, i) => (
                    <TableRow key={i} hover sx={{ "&:hover td": { color: "#fff" } }}>
                      <TableCell sx={{ color: "rgba(255,255,255,0.7)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>#{i + 1}</TableCell>
                      <TableCell sx={{ color: "#fff", fontWeight: 600, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                        <Stack direction="row" alignItems="center" gap={1}>
                          <Avatar sx={{ width: 24, height: 24, fontSize: 12, bgcolor: COLORS[i % COLORS.length] }}>{b._id[0]}</Avatar>
                          {b._id}
                        </Stack>
                      </TableCell>
                      <TableCell align="right" sx={{ color: "rgba(255,255,255,0.7)", borderBottom: "1px solid rgba(255,255,255,0.05)", fontFamily: "monospace" }}>
                        ₹{b.totalSpent.toLocaleString()}
                      </TableCell>
                      <TableCell align="right" sx={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                        <Chip label="VIP" size="small" sx={{ height: 20, fontSize: 10, bgcolor: "rgba(255, 215, 0, 0.15)", color: "#FFD700", border: "1px solid rgba(255, 215, 0, 0.3)" }} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </GlassCard>
          </Grid>


        </Grid>
      </Container>
    </Box>
  );
}