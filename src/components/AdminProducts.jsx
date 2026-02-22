// src/components/AdminProducts.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  IconButton,
  Paper,
  Stack,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Avatar,
  Chip,
  TablePagination,
  InputAdornment,
  Button,
  Container
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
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
  if (status === "live") return "success";
  if (status === "closed") return "warning";
  if (status === "delivered") return "info";
  if (status === "cancelled") return "error";
  return "default";
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  /* 🔍 filters */
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [date, setDate] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  /* 📄 pagination */
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const navigate = useNavigate();
  const role = sessionStorage.getItem("role");

  /* 🔐 Protect route */
  useEffect(() => {
    if (role !== "Admin") {
      navigate("/auctions");
      return;
    }
    fetchProducts();
    // eslint-disable-next-line
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get("/auctions");
      const data = Array.isArray(res.data)
        ? res.data
        : res.data?.auctions ?? [];
      setProducts(data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await api.delete(`/auctions/${id}`);
      setProducts((prev) =>
        prev.filter((p) => (p._id || p.id) !== id)
      );
      toast.success("Product deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleEdit = (product) => {
    navigate(`/update-auction/${product._id}`, {
      state: { auction: product }
    });
  };

  /* Get unique categories */
  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.category).filter(Boolean));
    return ["all", ...cats];
  }, [products]);

  /* ===============================
     FILTER + SORT
  =============================== */
  const filteredProducts = useMemo(() => {
    let list = [...products];

    /* 🔍 search */
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.pname?.toLowerCase().includes(q) ||
          p.location?.toLowerCase().includes(q)
      );
    }

    /* 🎛️ status */
    if (status !== "all") {
      list = list.filter(p =>
        String(p.status || "live").toLowerCase() === status.toLowerCase()
      );
    }

    /* 📁 category */
    if (category !== "all") {
      list = list.filter(p => p.category === category);
    }

    /* 📅 date (match created date) */
    if (date) {
      const filterDate = new Date(date).toDateString();
      list = list.filter(p => new Date(p.createdAt).toDateString() === filterDate);
    }

    /* 🔃 sort */
    switch (sortBy) {
      case "price-asc":
        list.sort(
          (a, b) =>
            (a.currentBid ?? a.startingPrice ?? 0) -
            (b.currentBid ?? b.startingPrice ?? 0)
        );
        break;
      case "price-desc":
        list.sort(
          (a, b) =>
            (b.currentBid ?? b.startingPrice ?? 0) -
            (a.currentBid ?? a.startingPrice ?? 0)
        );
        break;
      case "oldest":
        list.sort(
          (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
        );
        break;
      case "newest":
      default:
        list.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
    }

    return list;
  }, [products, search, status, category, date, sortBy]);

  /* Pagination logic */
  const paginatedList = useMemo(() => {
    return filteredProducts.slice(
      page * rowsPerPage,
      page * rowsPerPage + rowsPerPage
    );
  }, [filteredProducts, page, rowsPerPage]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  if (loading) return (
    <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
      <Typography variant="h6" color="text.secondary">Loading Products...</Typography>
    </Box>
  );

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
            Products
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage your auction inventory
          </Typography>
        </Box>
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
            placeholder="Search products..."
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

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Category</InputLabel>
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map(c => (
                <MenuItem key={c} value={c} sx={{ textTransform: 'capitalize' }}>
                  {c}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            type="date"
            size="small"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            sx={{ minWidth: 160 }}
          />

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="live">Live</MenuItem>
              <MenuItem value="closed">Closed</MenuItem>
              <MenuItem value="delivered">Delivered</MenuItem>
              <MenuItem value="cancelled">Cancelled</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Sort By</InputLabel>
            <Select
              label="Sort By"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <MenuItem value="newest">Newest</MenuItem>
              <MenuItem value="oldest">Oldest</MenuItem>
              <MenuItem value="price-asc">Price: Low to High</MenuItem>
              <MenuItem value="price-desc">Price: High to Low</MenuItem>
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
          <Table sx={{ minWidth: 800 }}>
            <TableHead sx={{ bgcolor: "#F9FAFB" }}>
              <TableRow>
                <TableCell sx={{ color: "#637381", fontWeight: 700, py: 2 }}>Product</TableCell>
                <TableCell sx={{ color: "#637381", fontWeight: 700 }}>Created At</TableCell>
                <TableCell sx={{ color: "#637381", fontWeight: 700 }}>Status</TableCell>
                <TableCell sx={{ color: "#637381", fontWeight: 700 }}>Price</TableCell>
                <TableCell align="right" sx={{ color: "#637381", fontWeight: 700 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                    <Typography color="text.secondary">No products found</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedList.map((row) => {
                  const id = row._id || row.id;
                  const img = row.images?.[0]
                    ? `${api.defaults.baseURL}/uploads/${row.images[0]}`
                    : "/placeholder.png";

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
                            <Typography variant="subtitle2" fontWeight={700} noWrap sx={{ maxWidth: 220, color: "#212B36" }}>
                              {row.pname}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {row.category || "General"} • {row.location || "Unknown"}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Stack>
                          <Typography variant="body2" fontWeight={500}>
                            {new Date(row.createdAt).toLocaleDateString()}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(row.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={row.status || "Live"}
                          size="small"
                          color={getStatusColor(row.status)}
                          sx={{
                            fontWeight: 700,
                            borderRadius: 1,
                            textTransform: 'capitalize',
                            height: 24,
                            fontSize: '0.75rem'
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {formatINR(row.currentBid || row.startingPrice || 0)}
                        </Typography>
                      </TableCell>

                      <TableCell align="right">
                        <IconButton
                          onClick={() => handleEdit(row)}
                          size="small"
                          sx={{ mr: 1, color: '#637381' }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          onClick={() => handleDelete(id)}
                          size="small"
                          sx={{ color: '#FF5630', bgcolor: 'rgba(255, 86, 48, 0.08)', '&:hover': { bgcolor: 'rgba(255, 86, 48, 0.16)' } }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredProducts.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{ borderTop: "1px solid #f0f0f0" }}
        />
      </Paper>
    </Container>
  );
}
