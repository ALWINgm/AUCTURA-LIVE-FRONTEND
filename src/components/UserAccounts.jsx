import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  CircularProgress,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Stack,
  Avatar
} from "@mui/material";
import { LocalShipping, Person, Search } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import api from "../api";

export default function UserAccounts() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  /* 🔍 FILTERS */
  const [roleTab, setRoleTab] = useState("user"); // "user" | "partner"
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/api/users");
      setUsers(res.data.users || []);
    } catch (err) {
      const status = err?.response?.status;
      toast.error("Failed to load users");

      if (status === 401 || status === 403) {
        toast.warning("Admin access required");
        navigate("/");
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (id, isActive) => {
    try {
      // Correct endpoint using /api prefix for consistency, though backend might handle root /users too.
      // safely use /api/users
      await api.patch(`/api/users/${id}/status`, { isActive });

      setUsers(prev =>
        prev.map(u => (u._id === id ? { ...u, isActive } : u))
      );

      toast.success(
        isActive ? "Account activated" : "Account deactivated"
      );
    } catch {
      toast.error("Status update failed");
    }
  };

  /* ===============================
     FILTER + SORT LOGIC
  =============================== */
  const filteredUsers = useMemo(() => {
    let list = [...users];

    // 1. Filter by Role Tab
    if (roleTab === "partner") {
      list = list.filter(u => String(u.role).toLowerCase() === "partner");
    } else {
      // "user" tab matches "user" role
      list = list.filter(u => String(u.role).toLowerCase() === "user");
    }

    // 2. Search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        u =>
          u.FullName?.toLowerCase().includes(q) ||
          u.Email?.toLowerCase().includes(q)
      );
    }

    // 3. Status Filter
    if (statusFilter !== "all") {
      list = list.filter(u =>
        statusFilter === "active" ? u.isActive : !u.isActive
      );
    }

    // 4. Sort
    switch (sortBy) {
      case "name-asc":
        list.sort((a, b) => a.FullName.localeCompare(b.FullName));
        break;
      case "name-desc":
        list.sort((a, b) => b.FullName.localeCompare(a.FullName));
        break;
      case "oldest":
        list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case "newest":
      default:
        list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return list;
  }, [users, search, statusFilter, sortBy, roleTab]);

  if (loading) {
    return (
      <Box sx={{ p: 4, display: "flex", justifyContent: "center", bgcolor: "#0f172a", minHeight: "100vh" }}>
        <CircularProgress sx={{ color: "#00F2FF" }} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        p: 3,
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", // Dark Theme
        color: "#fff"
      }}
    >
      <ToastContainer position="top-right" autoClose={2500} theme="dark" />

      <Stack direction="row" alignItems="center" gap={2} mb={4}>
        <Typography variant="h4" fontWeight={800} sx={{ background: "linear-gradient(90deg, #fff, #94a3b8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          User Management
        </Typography>
        <Chip label={`${filteredUsers.length} in view`} color="default" variant="outlined" sx={{ color: "#94a3b8", borderColor: "#334155" }} />
      </Stack>

      {/* --- TABS --- */}
      <Stack direction="row" spacing={2} mb={4}>
        <Button
          variant={roleTab === "user" ? "contained" : "outlined"}
          startIcon={<Person />}
          onClick={() => setRoleTab("user")}
          sx={{
            borderRadius: 3, px: 4, py: 1,
            bgcolor: roleTab === "user" ? "#3b82f6" : "transparent",
            borderColor: "#3b82f6",
            color: roleTab === "user" ? "#fff" : "#3b82f6",
            fontWeight: 700,
            textTransform: "none",
            "&:hover": { bgcolor: roleTab === "user" ? "#2563eb" : "rgba(59, 130, 246, 0.1)" }
          }}
        >
          Users
        </Button>
        <Button
          variant={roleTab === "partner" ? "contained" : "outlined"}
          startIcon={<LocalShipping />}
          onClick={() => setRoleTab("partner")}
          sx={{
            borderRadius: 3, px: 4, py: 1,
            bgcolor: roleTab === "partner" ? "#eab308" : "transparent",
            borderColor: "#eab308",
            color: roleTab === "partner" ? "#000" : "#eab308",
            fontWeight: 700,
            textTransform: "none",
            "&:hover": { bgcolor: roleTab === "partner" ? "#ca8a04" : "rgba(234, 179, 8, 0.1)" }
          }}
        >
          Partners
        </Button>
      </Stack>

      {/* 🔍 FILTER BAR */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ mb: 4, p: 2, bgcolor: "rgba(255,255,255,0.03)", borderRadius: 3, border: "1px solid rgba(255,255,255,0.05)" }}
      >
        <TextField
          label="Search by name or email"
          variant="outlined"
          size="small"
          value={search}
          onChange={e => setSearch(e.target.value)}
          fullWidth
          InputProps={{
            startAdornment: <Search sx={{ color: "gray", mr: 1 }} />,
            sx: { color: "#fff", "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" } }
          }}
          InputLabelProps={{ sx: { color: "gray" } }}
        />

        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel sx={{ color: "gray" }}>Status</InputLabel>
          <Select
            value={statusFilter}
            label="Status"
            onChange={e => setStatusFilter(e.target.value)}
            sx={{ color: "#fff", "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" }, "& .MuiSelect-icon": { color: "gray" } }}
          >
            <MenuItem value="all">All Status</MenuItem>
            <MenuItem value="active">Active Only</MenuItem>
            <MenuItem value="inactive">Banned Only</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel sx={{ color: "gray" }}>Sort By</InputLabel>
          <Select
            value={sortBy}
            label="Sort By"
            onChange={e => setSortBy(e.target.value)}
            sx={{ color: "#fff", "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" }, "& .MuiSelect-icon": { color: "gray" } }}
          >
            <MenuItem value="newest">Newest First</MenuItem>
            <MenuItem value="oldest">Oldest First</MenuItem>
            <MenuItem value="name-asc">Name (A-Z)</MenuItem>
            <MenuItem value="name-desc">Name (Z-A)</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      {/* 👥 USER CARDS */}
      {filteredUsers.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 8, opacity: 0.5 }}>
          <Typography variant="h6">No {roleTab}s found matching your filters.</Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredUsers.map(u => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={u._id}>
              <Card
                sx={{
                  borderRadius: 3,
                  bgcolor: "rgba(30, 41, 59, 0.6)",
                  backdropFilter: "blur(12px)",
                  border: "1px solid rgba(255,255,255,0.05)",
                  color: "#fff",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-5px)",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
                    border: `1px solid ${roleTab === 'partner' ? '#eab308' : '#3b82f6'}`
                  }
                }}
              >
                <CardContent>
                  <Stack direction="row" alignItems="center" gap={2} mb={2}>
                    <Avatar
                      src={u.avatarUrl}
                      alt={u.FullName}
                      sx={{
                        width: 50, height: 50,
                        bgcolor: roleTab === 'partner' ? '#eab308' : '#3b82f6',
                        color: roleTab === 'partner' ? '#000' : '#fff',
                        fontWeight: 700
                      }}
                    >
                      {u.FullName?.[0] || "?"}
                    </Avatar>
                    <Box>
                      <Typography fontWeight={700} noWrap sx={{ maxWidth: 160 }}>{u.FullName}</Typography>
                      <Typography variant="caption" color="rgba(255,255,255,0.5)">
                        Joined: {new Date(u.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack spacing={1} mb={3}>
                    <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.7)", display: 'flex', alignItems: 'center', gap: 1 }}>
                      📧 {u.Email}
                    </Typography>
                    {u.Phone && (
                      <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.7)", display: 'flex', alignItems: 'center', gap: 1 }}>
                        📞 {u.Phone}
                      </Typography>
                    )}

                    {roleTab === "partner" && (
                      <Box sx={{ mt: 1, p: 1, bgcolor: "rgba(255,215,0,0.1)", borderRadius: 1.5, border: "1px dashed rgba(255,215,0,0.3)" }}>
                        <Typography variant="caption" color="#fbbf24" display="block">
                          🚛 {u.vehicle || "No Vehicle Info"}
                        </Typography>
                      </Box>
                    )}
                  </Stack>

                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Chip
                      label={u.isActive ? "Active" : "Banned"}
                      color={u.isActive ? "success" : "error"}
                      size="small"
                      variant="outlined"
                    />

                    <Button
                      size="small"
                      variant={u.isActive ? "outlined" : "contained"}
                      color={u.isActive ? "error" : "success"}
                      onClick={() => toggleStatus(u._id, !u.isActive)}
                      sx={{ borderRadius: 2 }}
                    >
                      {u.isActive ? "Ban" : "Activate"}
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
