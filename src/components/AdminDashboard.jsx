import React from "react";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Divider
} from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <Box sx={{ p: 4, bgcolor: "#fff", minHeight: "100vh", color: "#1e293b" }}>
      {/* HEADER */}
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Admin Dashboard
      </Typography>
      <Typography color="text.secondary" mb={4}>
        Manage auctions, winners, and platform users
      </Typography>

      {/* OVERVIEW CARDS */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={4}>
          <DashboardCard
            title="Products"
            desc="Create, update and delete auction products"
            action={() => navigate("/admin-products")}
            btn="Manage Products"
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <DashboardCard
            title="Winners"
            desc="View auction winners & payment status"
            action={() => navigate("/admin/winners")}
            btn="Winner Details"
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <DashboardCard
            title="Users"
            desc="View & manage user accounts"
            action={() => navigate("/admin-users")}
            btn="User Details"
          />

        </Grid>
        <Grid item xs={12} md={4}>
          <DashboardCard
            title="Analytics"
            desc="View platform analytics and insights"
            action={() => navigate("/admin-analytics")}
            btn="View Analytics"
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <DashboardCard
            title="Messages"
            desc="View and reply to user inquiries"
            action={() => navigate("/admin-messages")}
            btn="View Messages"
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <DashboardCard
            title="Officers"
            desc="Manage inspection officers & assignments"
            action={() => navigate("/admin-officers")}
            btn="Manage Officers"
          />
        </Grid>
      </Grid>
    </Box>
  );
}

/* ---------- CARD COMPONENT ---------- */
function DashboardCard({ title, desc, action, btn }) {
  return (
    <Card
      sx={{
        height: "100%",
        borderRadius: 4,
        boxShadow: "0 12px 30px rgba(0,0,0,0.08)"
      }}
    >
      <CardContent>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          {title}
        </Typography>

        <Typography color="text.secondary" mb={3}>
          {desc}
        </Typography>

        <Button variant="contained" onClick={action}>
          {btn}
        </Button>
      </CardContent>
    </Card>
  );
}
