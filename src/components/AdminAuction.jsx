// src/components/AdminAuction.jsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Switch,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Stack,
  Paper,
  Divider,
  Snackbar,
  Alert
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import PhotoCamera from "@mui/icons-material/PhotoCamera";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import api from "../api";
import { useLocation, useNavigate } from "react-router-dom";
import "./styles/AdminAuction.css"; // Import the styles

/**
 * AdminAuction
 * - Supports multiple image upload with previews
 * - When editing: shows existing images and offers "Keep existing" (default) or "Replace with new upload"
 * - Professional Layout Redesign
 */
export default function AdminAuction() {
  const locationState = useLocation();
  const navigate = useNavigate();
  const editing = Boolean(locationState.state?.auction);

  /* State Initialization */
  const [input, setInput] = useState({
    pname: "",
    description: "",
    startingPrice: "",
    startTime: "",
    auctionEnd: "",
    available: true,
    images: [], // File objects (new uploads)
    video: null, // New video file
    video2: null, // New video file 2
    category: "",
    location: "",
    propertyLocation: "", // Initialize new field
  });

  // existingImages are the filenames (or urls) returned by backend for an auction already saved
  const [existingImages, setExistingImages] = useState([]); // string[]
  const [existingVideo, setExistingVideo] = useState(""); // string (filename)
  const [existingVideo2, setExistingVideo2] = useState(""); // string (filename)
  const [replaceImages, setReplaceImages] = useState(false); // when true, uploaded files will replace existingImages

  const commonLocations = [
    // Municipal Corporations (Major Cities)
    "Thiruvananthapuram, Kerala",
    "Kochi, Kerala",
    "Kozhikode, Kerala",
    "Kollam, Kerala",
    "Thrissur, Kerala",
    "Kannur, Kerala",
    // ... (rest of the districts can be kept or loaded from a constant file if needed, keeping short here for cleanliness, user didn't ask to change content)
    "Attingal, Kerala", "Nedumangad, Kerala", "Neyyattinkara, Kerala", "Varkala, Kerala",
    "Karunagappalli, Kerala", "Kottarakara, Kerala", "Paravur, Kerala", "Punalur, Kerala",
    "Adoor, Kerala", "Pandalam, Kerala", "Pathanamthitta, Kerala", "Thiruvalla, Kerala",
    "Alappuzha, Kerala", "Chengannur, Kerala", "Cherthala, Kerala", "Haripad, Kerala", "Kayamkulam, Kerala", "Mavelikkara, Kerala",
    "Changanassery, Kerala", "Erattupetta, Kerala", "Ettumanoor, Kerala", "Kottayam, Kerala", "Pala, Kerala", "Vaikom, Kerala",
    "Kattappana, Kerala", "Thodupuzha, Kerala",
    "Aluva, Kerala", "Angamaly, Kerala", "Eloor, Kerala", "Kalamassery, Kerala", "Koothattukulam, Kerala", "Kothamangalam, Kerala", "Maradu, Kerala", "Muvattupuzha, Kerala", "North Paravur, Kerala", "Perumbavoor, Kerala", "Piravom, Kerala", "Thrikkakkara, Kerala", "Thrippunithura, Kerala",
    "Chalakudy, Kerala", "Chavakkad, Kerala", "Guruvayur, Kerala", "Irinjalakuda, Kerala", "Kodungallur, Kerala", "Kunnamkulam, Kerala", "Wadakkancherry, Kerala", "Mundur, Kerala", "Punkunnam, Kerala",
    "Cherpulassery, Kerala", "Chittur-Thathamangalam, Kerala", "Mannarkkad, Kerala", "Ottappalam, Kerala", "Palakkad, Kerala", "Pattambi, Kerala", "Shornur, Kerala",
    "Kondotty, Kerala", "Kottakkal, Kerala", "Malappuram, Kerala", "Manjeri, Kerala", "Nilambur, Kerala", "Parappanangadi, Kerala", "Perinthalmanna, Kerala", "Ponnani, Kerala", "Tanur, Kerala", "Tirur, Kerala", "Tirurangadi, Kerala", "Valanchery, Kerala",
    "Feroke, Kerala", "Koduvally, Kerala", "Koyilandy, Kerala", "Mukkam, Kerala", "Payyoli, Kerala", "Ramanattukara, Kerala", "Vatakara, Kerala",
    "Kalpetta, Kerala", "Mananthavady, Kerala", "Sultan Bathery, Kerala",
    "Anthoor, Kerala", "Iritty, Kerala", "Kuthuparamba, Kerala", "Mattannur, Kerala", "Panoor, Kerala", "Payyanur, Kerala", "Sreekandapuram, Kerala", "Taliparamba, Kerala", "Thalassery, Kerala",
    "Kanhangad, Kerala", "Kasaragod, Kerala", "Nileshwaram, Kerala"
  ];

  /* Toast State */
  const [toast, setToast] = useState({ open: false, message: "", type: "success" });

  const showToast = (message, type = "success") => {
    setToast({ open: true, message, type });
  };

  const categories = [
    "Property Auctions",
    "Car",
    "Bike",
    "Electronics",
    "Collectible",
    "Art",
    "Luxury",
    "Other",
  ];

  useEffect(() => {
    if (editing) {
      const a = locationState.state.auction;
      setInput({
        pname: a.pname || "",
        description: a.description || "",
        startingPrice: a.startingPrice || a.startPrice || "",
        startTime: a.startTime
          ? a.startTime.slice
            ? a.startTime.slice(0, 16)
            : a.startTime
          : "",
        auctionEnd: a.auctionEnd
          ? a.auctionEnd.slice
            ? a.auctionEnd.slice(0, 16)
            : a.auctionEnd
          : "",
        available: typeof a.available === "boolean" ? a.available : true,
        images: [], // new uploads start empty
        video: null,
        video2: null,
        category: a.category || "",
        location: a.location || "",
        propertyLocation: a.propertyLocation || "", // Initialize new field
      });

      // populate existing images (filenames or relative paths from backend)
      setExistingImages(Array.isArray(a.images) ? a.images.slice() : []);
      setExistingVideo(a.video || "");
      setExistingVideo2(a.video2 || "");
      setReplaceImages(false); // default keep existing images
    }
  }, [editing, locationState]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInput((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggle = () => {
    setInput((prev) => ({ ...prev, available: !prev.available }));
  };

  /* Limit images to 20 */
  const handleFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setInput((prev) => {
      const total = prev.images.length + files.length;
      if (total > 20) {
        showToast("Maximum 20 images allowed. Some images were not added.", "warning");
        const remaining = 20 - prev.images.length;
        const toAdd = files.slice(0, remaining);
        return { ...prev, images: [...prev.images, ...toAdd] };
      }
      return { ...prev, images: [...prev.images, ...files] };
    });

    if (editing) setReplaceImages(true);
  };

  const removeNewFile = (index) => {
    setInput((prev) => {
      const nextFiles = prev.images.slice();
      nextFiles.splice(index, 1);
      return { ...prev, images: nextFiles };
    });
  };

  const handleVideo = (e) => {
    const file = e.target.files[0];
    if (file) {
      setInput((prev) => ({ ...prev, video: file }));
    }
  };

  const removeNewVideo = () => {
    setInput((prev) => ({ ...prev, video: null }));
  };

  const handleVideo2 = (e) => {
    const file = e.target.files[0];
    if (file) {
      setInput((prev) => ({ ...prev, video2: file }));
    }
  };

  const removeNewVideo2 = () => {
    setInput((prev) => ({ ...prev, video2: null }));
  };

  const moveImage = (index, direction) => {
    setInput((prev) => {
      const newImages = [...prev.images];
      if (direction === -1 && index > 0) {
        [newImages[index], newImages[index - 1]] = [newImages[index - 1], newImages[index]];
      } else if (direction === 1 && index < newImages.length - 1) {
        [newImages[index], newImages[index + 1]] = [newImages[index + 1], newImages[index]];
      }
      return { ...prev, images: newImages };
    });
  };

  const clearExistingImages = () => {
    setExistingImages([]);
    setReplaceImages(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!input.location || input.location.toString().trim() === "") {
      showToast("Please provide a location.", "warning");
      return;
    }

    if (editing && replaceImages && input.images.length === 0) {
      if (
        !window.confirm(
          "You chose to replace existing images but haven't uploaded any new images. This will remove all existing images. Continue?"
        )
      ) {
        return;
      }
    }

    const fd = new FormData();
    Object.keys(input).forEach((k) => {
      if (k !== "images" && k !== "video" && k !== "video2") fd.append(k, input[k]);
    });

    if (!editing || (editing && replaceImages)) {
      input.images.forEach((f) => fd.append("images", f));
    }

    if (input.video) {
      fd.append("video", input.video);
    }
    if (input.video2) {
      fd.append("video2", input.video2);
    }

    try {
      if (editing) {
        const id = locationState.state.auction._id;
        await api.put(`/auctions/${id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        showToast("Auction updated successfully!", "success");
      } else {
        await api.post("/auctions", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        showToast("Auction created successfully!", "success");
      }

      setTimeout(() => navigate("/auctions"), 1500);
    } catch (err) {
      console.error(err);
      showToast("Error creating/updating auction", "error");
    }
  };

  const filePreviewUrl = (file) => {
    try {
      return URL.createObjectURL(file);
    } catch {
      return "";
    }
  };

  const existingImageUrl = (imgName) => {
    if (!imgName) return "";
    return `${api.defaults.baseURL}/uploads/${imgName}`;
  };

  return (
    <Box className="admin-auction-container" sx={{ bgcolor: '#fff', minHeight: '100vh', p: 4 }}>
      <Typography variant="h3" className="admin-auction-header">
        {editing ? "Edit Auction" : "New Auction"}
      </Typography>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={5}>

          {/* LEFT COLUMN: Core Details */}
          <Grid item xs={12} md={7}>
            <Paper elevation={0} sx={{ p: 4, borderRadius: 4, bgcolor: '#f8fafc' }}>
              <div className="form-section-title">
                <Typography variant="h6" fontWeight="bold">Asset Information</Typography>
              </div>

              <Stack spacing={3}>
                <TextField
                  fullWidth
                  label="Auction Title"
                  name="pname"
                  value={input.pname}
                  onChange={handleChange}
                  required
                  variant="outlined"
                  placeholder="e.g. Vintage 1967 Mustang Shelby GT500"
                  sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#fff' } }}
                />

                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <FormControl fullWidth>
                      <InputLabel>Category</InputLabel>
                      <Select
                        label="Category"
                        name="category"
                        value={input.category}
                        onChange={handleChange}
                        sx={{ bgcolor: '#fff' }}
                      >
                        <MenuItem value=""><em>None</em></MenuItem>
                        {categories.map((c) => (<MenuItem key={c} value={c}>{c}</MenuItem>))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Starting Bid"
                      name="startingPrice"
                      type="number"
                      value={input.startingPrice}
                      onChange={handleChange}
                      required
                      InputProps={{
                        startAdornment: <Typography color="text.secondary" sx={{ mr: 1 }}>₹</Typography>,
                        inputProps: { min: 0 }
                      }}
                      sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#fff' } }}
                    />
                  </Grid>
                </Grid>

                <TextField
                  fullWidth
                  label="Story & Details"
                  name="description"
                  value={input.description}
                  onChange={handleChange}
                  multiline
                  rows={5}
                  placeholder="Tell a compelling story about this item..."
                  sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#fff' } }}
                />

                {/* Conditional Field for Property Auctions */}
                {input.category === "Property Auctions" && (
                  <TextField
                    fullWidth
                    label="Property Address/Location"
                    name="propertyLocation"
                    value={input.propertyLocation || ""} // Ensure controlled input
                    onChange={handleChange}
                    placeholder="Enter specific property address..."
                    helperText="Visible only for Property Auctions"
                    sx={{
                      '& .MuiOutlinedInput-root': { bgcolor: '#fff' },
                      mt: 2,
                      border: '1px solid #fbbf24', // Gold border to highlight importance
                      borderRadius: 1
                    }}
                  />
                )}
              </Stack>
            </Paper>

            <Box sx={{ mt: 4 }}>
              <Paper elevation={0} sx={{ p: 4, borderRadius: 4, bgcolor: '#f1f5f9' }}>
                <div className="form-section-title">
                  <Typography variant="h6" fontWeight="bold">Location & Visibility</Typography>
                </div>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>City / Region</InputLabel>
                      <Select
                        label="City / Region"
                        name="location"
                        value={commonLocations.includes(input.location) ? input.location : (input.location || "")}
                        onChange={(e) => {
                          const v = e.target.value;
                          setInput((prev) => ({ ...prev, location: v === "Other" ? "" : v }));
                        }}
                        sx={{ bgcolor: '#fff' }}
                      >
                        {commonLocations.map((loc) => (<MenuItem key={loc} value={loc}>{loc}</MenuItem>))}
                        <MenuItem value="">Other</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Precise Location"
                      name="location"
                      value={input.location}
                      onChange={handleChange}
                      placeholder="Street Address or Area"
                      disabled={commonLocations.includes(input.location)}
                      sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#fff' } }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Box sx={{
                      mt: 1,
                      p: 2,
                      borderRadius: 3,
                      bgcolor: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      border: '1px solid #e2e8f0'
                    }}>
                      <Box>
                        <Typography variant="subtitle2" fontWeight="700">Live Status</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {input.available ? "Auction is visible to all users" : "Auction is hidden (Draft)"}
                        </Typography>
                      </Box>
                      <Switch checked={input.available} onChange={handleToggle} color="success" />
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            </Box>
          </Grid>

          {/* RIGHT COLUMN: Timing & Media */}
          <Grid item xs={12} md={5}>
            <Stack spacing={4}>
              <Paper elevation={0} sx={{ p: 4, borderRadius: 4, bgcolor: '#fff', border: '1px solid #e2e8f0' }}>
                <div className="form-section-title">
                  <Typography variant="h6" fontWeight="bold">Event Schedule</Typography>
                </div>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      type="datetime-local"
                      label="Opens At"
                      name="startTime"
                      value={input.startTime}
                      onChange={handleChange}
                      InputLabelProps={{ shrink: true }}
                      helperText="Optional (Defaults to now if empty)"
                      sx={{
                        '& .MuiOutlinedInput-root': { bgcolor: '#fff' },
                        '& input::-webkit-calendar-picker-indicator': {
                          cursor: 'pointer',
                          filter: 'invert(0.4)', // Ensure visibility against white bg
                        }
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      type="datetime-local"
                      label="Closes At"
                      name="auctionEnd"
                      value={input.auctionEnd}
                      onChange={handleChange}
                      required
                      InputLabelProps={{ shrink: true }}
                      helperText="When does bidding end?"
                      error={input.startTime && input.auctionEnd && new Date(input.startTime) >= new Date(input.auctionEnd)}
                      sx={{
                        '& .MuiOutlinedInput-root': { bgcolor: '#fff' },
                        '& input::-webkit-calendar-picker-indicator': {
                          cursor: 'pointer',
                          filter: 'invert(0.4)',
                        }
                      }}
                    />
                  </Grid>
                </Grid>
              </Paper>

              <Paper elevation={0} sx={{ p: 4, borderRadius: 4, bgcolor: '#fff', border: '1px solid #e2e8f0', minHeight: 400 }}>
                <div className="form-section-title">
                  <Typography variant="h6" fontWeight="bold">Visual Gallery</Typography>
                </div>

                {/* Image Upload Area */}
                <div className="upload-area">
                  <label htmlFor="file-upload" style={{ display: 'block', width: '100%', height: '100%' }}>
                    <CloudUploadIcon sx={{ fontSize: 28, mb: 0.5, color: '#8b5cf6' }} />
                    <Typography variant="body1" sx={{ color: '#334155', fontWeight: 600, mb: 0 }}>
                      Drop images here
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      Max 20 images allowed
                    </Typography>
                    <input id="file-upload" hidden multiple accept="image/*" type="file" onChange={handleFiles} />
                  </label>
                </div>

                {/* Previews */}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 15 }}>
                  {input.images.map((f, idx) => (
                    <div key={idx} style={{
                      position: 'relative',
                      width: 80,
                      height: 60,
                      borderRadius: 8,
                      overflow: 'hidden',
                      boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                      border: '1px solid #e2e8f0'
                    }}>
                      <img
                        src={filePreviewUrl(f)}
                        alt="preview"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />

                      {/* Delete Button */}
                      <IconButton
                        size="small"
                        onClick={() => removeNewFile(idx)}
                        sx={{
                          position: 'absolute',
                          top: 2,
                          right: 2,
                          bgcolor: 'rgba(255,255,255,0.9)',
                          width: 18,
                          height: 18,
                          '&:hover': { bgcolor: '#fee2e2' },
                          zIndex: 2
                        }}
                      >
                        <DeleteIcon sx={{ fontSize: 12, color: '#ef4444' }} />
                      </IconButton>

                      {/* Move Controls Overlay */}
                      <Box sx={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: 20,
                        bgcolor: 'rgba(0,0,0,0.4)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        px: 0.5
                      }}>
                        <IconButton
                          size="small"
                          disabled={idx === 0}
                          onClick={() => moveImage(idx, -1)}
                          sx={{ color: '#fff', p: 0.2, '&.Mui-disabled': { opacity: 0.3 } }}
                        >
                          <ArrowBackIcon sx={{ fontSize: 12 }} />
                        </IconButton>
                        <IconButton
                          size="small"
                          disabled={idx === input.images.length - 1}
                          onClick={() => moveImage(idx, 1)}
                          sx={{ color: '#fff', p: 0.2, '&.Mui-disabled': { opacity: 0.3 } }}
                        >
                          <ArrowForwardIcon sx={{ fontSize: 12 }} />
                        </IconButton>
                      </Box>
                    </div>
                  ))}
                </div>

                {/* Existing Images Section */}
                {editing && existingImages.length > 0 && (
                  <Box sx={{ mt: 4, pt: 3, borderTop: '1px dashed #e2e8f0' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">EXISTING GALLERY</Typography>
                      <Button size="small" color="error" onClick={() => { if (window.confirm("Delete all existing?")) clearExistingImages(); }}>Clear All</Button>
                    </Box>
                    <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 1 }}>
                      {existingImages.map((img, idx) => (
                        <Box key={idx} sx={{ minWidth: 60, width: 60, height: 60, borderRadius: 2, overflow: 'hidden' }}>
                          <img src={existingImageUrl(img)} alt="old" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </Box>
                      ))}
                    </Stack>
                    <Button
                      fullWidth
                      variant={replaceImages ? "contained" : "outlined"}
                      color="secondary"
                      size="small"
                      onClick={() => setReplaceImages(!replaceImages)}
                      sx={{ mt: 1, borderRadius: 2 }}
                    >
                      {replaceImages ? "Replacing with New Only" : "Merge (Keep Existing)"}
                    </Button>
                  </Box>
                )}
              </Paper>

              <Paper elevation={0} sx={{ p: 4, borderRadius: 4, bgcolor: '#fff', border: '1px solid #e2e8f0', mt: 3 }}>
                <div className="form-section-title">
                  <Typography variant="h6" fontWeight="bold">Video Teasers</Typography>
                </div>

                {/* Video 1 */}
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>Video 1</Typography>
                {!input.video && !existingVideo ? (
                  <div className="upload-area" style={{ minHeight: 150, marginBottom: 20 }}>
                    <label htmlFor="video-upload" style={{ display: 'block', width: '100%', height: '100%' }}>
                      <CloudUploadIcon sx={{ fontSize: 28, mb: 0.5, color: '#f59e0b' }} />
                      <Typography variant="body1" sx={{ color: '#334155', fontWeight: 600, mb: 0 }}>
                        Upload Video 1
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        MP4, WebM (Max 50MB)
                      </Typography>
                      <input id="video-upload" hidden type="file" accept="video/*" onChange={handleVideo} />
                    </label>
                  </div>
                ) : (
                  <Box sx={{ mt: 2, mb: 4 }}>
                    {(input.video || existingVideo) && (
                      <Box sx={{ position: 'relative', borderRadius: 2, overflow: 'hidden', bgcolor: '#000', mb: 2 }}>
                        <video
                          width="100%"
                          controls
                          src={input.video ? URL.createObjectURL(input.video) : existingImageUrl(existingVideo)}
                          style={{ display: 'block' }}
                        />
                        {input.video && (
                          <IconButton
                            size="small"
                            onClick={removeNewVideo}
                            sx={{
                              position: 'absolute',
                              top: 8,
                              right: 8,
                              bgcolor: 'rgba(255,255,255,0.9)',
                              '&:hover': { bgcolor: '#fee2e2' },
                              zIndex: 2
                            }}
                          >
                            <DeleteIcon sx={{ fontSize: 16, color: '#ef4444' }} />
                          </IconButton>
                        )}
                      </Box>
                    )}

                    {/* Existing video specific controls */}
                    {editing && existingVideo && !input.video && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1, bgcolor: '#f8fafc', borderRadius: 2 }}>
                        <Typography variant="caption" fontWeight="bold" color="text.secondary">CURRENT VIDEO 1</Typography>
                        <input id="video-replace" hidden type="file" accept="video/*" onChange={handleVideo} />
                        <label htmlFor="video-replace">
                          <Button component="span" size="small" variant="outlined">Replace Video 1</Button>
                        </label>
                      </Box>
                    )}
                  </Box>
                )}

                {/* Video 2 */}
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>Video 2</Typography>
                {!input.video2 && !existingVideo2 ? (
                  <div className="upload-area" style={{ minHeight: 150 }}>
                    <label htmlFor="video-upload-2" style={{ display: 'block', width: '100%', height: '100%' }}>
                      <CloudUploadIcon sx={{ fontSize: 28, mb: 0.5, color: '#f59e0b' }} />
                      <Typography variant="body1" sx={{ color: '#334155', fontWeight: 600, mb: 0 }}>
                        Upload Video 2
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        MP4, WebM (Max 50MB)
                      </Typography>
                      <input id="video-upload-2" hidden type="file" accept="video/*" onChange={handleVideo2} />
                    </label>
                  </div>
                ) : (
                  <Box sx={{ mt: 2 }}>
                    {(input.video2 || existingVideo2) && (
                      <Box sx={{ position: 'relative', borderRadius: 2, overflow: 'hidden', bgcolor: '#000', mb: 2 }}>
                        <video
                          width="100%"
                          controls
                          src={input.video2 ? URL.createObjectURL(input.video2) : existingImageUrl(existingVideo2)}
                          style={{ display: 'block' }}
                        />
                        {input.video2 && (
                          <IconButton
                            size="small"
                            onClick={removeNewVideo2}
                            sx={{
                              position: 'absolute',
                              top: 8,
                              right: 8,
                              bgcolor: 'rgba(255,255,255,0.9)',
                              '&:hover': { bgcolor: '#fee2e2' },
                              zIndex: 2
                            }}
                          >
                            <DeleteIcon sx={{ fontSize: 16, color: '#ef4444' }} />
                          </IconButton>
                        )}
                      </Box>
                    )}

                    {/* Existing video 2 specific controls */}
                    {editing && existingVideo2 && !input.video2 && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1, bgcolor: '#f8fafc', borderRadius: 2 }}>
                        <Typography variant="caption" fontWeight="bold" color="text.secondary">CURRENT VIDEO 2</Typography>
                        <input id="video-replace-2" hidden type="file" accept="video/*" onChange={handleVideo2} />
                        <label htmlFor="video-replace-2">
                          <Button component="span" size="small" variant="outlined">Replace Video 2</Button>
                        </label>
                      </Box>
                    )}
                  </Box>
                )}
              </Paper>
            </Stack>
          </Grid>
        </Grid>

        {/* Floating Action Bar */}
        <Box sx={{
          position: 'sticky',
          bottom: 20,
          mt: 6,
          p: 2,
          bgcolor: 'rgba(255,255,255,0.8)',
          backdropFilter: 'blur(10px)',
          borderRadius: 4,
          boxShadow: '0 -4px 20px rgba(0,0,0,0.05)',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 2,
          border: '1px solid rgba(255,255,255,0.3)'
        }}>
          <Button
            variant="text"
            size="large"
            onClick={() => navigate('/auctions')}
            sx={{ color: '#64748b', fontWeight: 600 }}
          >
            Discard
          </Button>
          <Button
            type="submit"
            variant="contained"
            size="large"
            className="action-btn-save"
            startIcon={editing ? null : <PhotoCamera sx={{ opacity: 0.8 }} />}
          >
            {editing ? "Save Changes" : "Publish Auction"}
          </Button>
        </Box>
      </form>

      {/* Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setToast({ ...toast, open: false })}
          severity={toast.type}
          sx={{ width: "100%", fontWeight: 600, boxShadow: 3 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
