// src/components/DeleteAuction.jsx
import React, { useState } from "react";
import { Box, Button, TextField, Card, CardContent, Typography } from "@mui/material";
import api from "../api";
import { useNavigate } from "react-router-dom";

export default function DeleteAuction(){
  const [auctionId, setAuctionId] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleDelete = async () => {
    if (!auctionId) return alert("Enter Auction ID");
    if (!window.confirm("Delete?")) return;
    setLoading(true);
    try {
      await api.delete(`/auctions/${auctionId}`);
      alert("Deleted");
      navigate("/auctions");
    } catch (err) { console.error(err); alert("Delete failed"); }
    finally { setLoading(false); }
  };

  return (
    <Box sx={{ display:"flex", justifyContent:"center", mt:10, px:2 }}>
      <Card sx={{ maxWidth:500, width:"100%", boxShadow:4, borderRadius:3 }}>
        <CardContent sx={{ p:4 }}>
          <Typography variant="h5" align="center" gutterBottom>Delete Auction</Typography>
          <Typography variant="body2" color="text.secondary" align="center" mb={3}>Enter Auction ID to permanently remove.</Typography>
          <TextField label="Auction ID" fullWidth value={auctionId} onChange={e=>setAuctionId(e.target.value)} margin="normal" />
          <Button fullWidth variant="contained" color="error" onClick={handleDelete} disabled={loading} sx={{ mt:2 }}>{loading ? "Deleting..." : "Delete Auction"}</Button>
          <Button fullWidth variant="outlined" sx={{ mt:2 }} onClick={()=>navigate("/admin-auction")}>Back to Admin</Button>
        </CardContent>
      </Card>
    </Box>
  );
}
