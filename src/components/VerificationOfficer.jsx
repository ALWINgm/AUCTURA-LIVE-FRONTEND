import React, { useState, useEffect } from "react";
import {
    Container,
    Paper,
    Typography,
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Badge,
    Select,
    MenuItem,
    TextField
} from "@mui/material";
import { Check as CheckIcon, Close as CloseIcon, LocationOn as LocationIcon, VerifiedUser as VerifiedUserIcon, Refresh as RefreshIcon } from "@mui/icons-material";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function VerificationOfficer() {
    const [requests, setRequests] = useState([]);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [regionFilter, setRegionFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");
    const [searchTerm, setSearchTerm] = useState("");
    const [assignedCity, setAssignedCity] = useState(null);
    const [fullViewOpen, setFullViewOpen] = useState(false);

    useEffect(() => {
        // Load User Context
        const userStr = sessionStorage.getItem("user");
        if (userStr) {
            const u = JSON.parse(userStr);
            if (u.City) {
                setRegionFilter(u.City);
                setAssignedCity(u.City);
            }
        }

        loadRequests();
        const interval = setInterval(loadRequests, 3000); // Auto-refresh every 3s
        return () => clearInterval(interval);
    }, []);

    const loadRequests = () => {
        const queue = JSON.parse(localStorage.getItem("officer_queue") || "[]");
        setRequests(queue);
    };

    const handleVerify = (request, status) => {
        const queue = JSON.parse(localStorage.getItem("officer_queue") || "[]");

        // Update status in shared queue
        const updatedQueue = queue.map(r => {
            if (r.id === request.id) {
                return { ...r, status: status };
            }
            return r;
        });

        localStorage.setItem("officer_queue", JSON.stringify(updatedQueue));

        // Trigger specific event for Partner Page polling
        setRequests(updatedQueue);
        toast.success(`Request ${status === 'approved' ? 'Approved' : 'Rejected'}!`);
        setDialogOpen(false);
    };

    const handleOpenReview = (request) => {
        setSelectedRequest(request);
        setDialogOpen(true);
    };

    const filteredRequests = requests.filter(r => {
        const matchesRegion = regionFilter === "All" || r.region === regionFilter;
        const matchesStatus = statusFilter === "All" || r.status === statusFilter;
        const matchesSearch = r.name.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesRegion && matchesStatus && matchesSearch;
    });

    // Sort: Pending first
    filteredRequests.sort((a, b) => (a.status === 'pending' ? -1 : 1));

    return (
        <Container maxWidth="lg" sx={{ py: 5 }}>
            <ToastContainer />
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" fontWeight={700} gutterBottom>
                        Officer Dashboard
                    </Typography>
                    <Typography color="textSecondary">Manage Delivery Partner Verification Requests</Typography>
                </Box>

                {assignedCity ? (
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <TextField
                            placeholder="Search by name..."
                            size="small"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            sx={{ bgcolor: 'white' }}
                        />
                        <Select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            size="small"
                            sx={{ minWidth: 150, bgcolor: 'background.paper' }}
                        >
                            <MenuItem value="All">All Status</MenuItem>
                            <MenuItem value="pending">Pending</MenuItem>
                            <MenuItem value="approved">Approved</MenuItem>
                            <MenuItem value="rejected">Rejected</MenuItem>
                        </Select>
                        <Chip
                            icon={<LocationIcon />}
                            label={`Jurisdiction: ${assignedCity}`}
                            color="primary"
                            sx={{ fontSize: '1rem', px: 1, py: 2 }}
                        />
                    </Box>
                ) : (
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <TextField
                            placeholder="Search by name..."
                            size="small"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            sx={{ bgcolor: 'white' }}
                        />
                        <Select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            size="small"
                            sx={{ minWidth: 150, bgcolor: 'background.paper' }}
                        >
                            <MenuItem value="All">All Status</MenuItem>
                            <MenuItem value="pending">Pending</MenuItem>
                            <MenuItem value="approved">Approved</MenuItem>
                            <MenuItem value="rejected">Rejected</MenuItem>
                        </Select>
                        <Select
                            value={regionFilter}
                            onChange={(e) => setRegionFilter(e.target.value)}
                            size="small"
                            sx={{ minWidth: 200, bgcolor: 'background.paper' }}
                        >
                            <MenuItem value="All">All Regions</MenuItem>
                            <MenuItem value="Thrissur">Thrissur Hub</MenuItem>
                            <MenuItem value="Kochi">Kochi Regional Office</MenuItem>
                            <MenuItem value="Trivandrum">Trivandrum HQ</MenuItem>
                            <MenuItem value="Calicut">Calicut North</MenuItem>
                        </Select>
                    </Box>
                )}
            </Box>

            <TableContainer component={Paper} elevation={3}>
                <Table>
                    <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                        <TableRow>
                            <TableCell><strong>Request ID</strong></TableCell>
                            <TableCell><strong>Applicant Name</strong></TableCell>
                            <TableCell><strong>Region</strong></TableCell>
                            <TableCell><strong>Time</strong></TableCell>
                            <TableCell><strong>Status</strong></TableCell>
                            <TableCell align="center"><strong>Actions</strong></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredRequests.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                                    <Typography color="textSecondary">No verification requests found.</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredRequests.map((req) => (
                                <TableRow key={req.id} hover>
                                    <TableCell>#{req.id}</TableCell>
                                    <TableCell>{req.name}</TableCell>
                                    <TableCell>
                                        <Chip icon={<LocationIcon />} label={req.region} size="small" variant="outlined" />
                                    </TableCell>
                                    <TableCell>{req.time}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={req.status.toUpperCase()}
                                            color={req.status === 'approved' ? 'success' : req.status === 'pending' ? 'warning' : 'error'}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        {req.status === 'pending' ? (
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                size="small"
                                                onClick={() => handleOpenReview(req)}
                                                startIcon={<VerifiedUserIcon />}
                                            >
                                                Review
                                            </Button>
                                        ) : (
                                            <Typography variant="caption" color="textSecondary">Processed</Typography>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* REVIEW DIALOG */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Verification Review</DialogTitle>
                <DialogContent>
                    {selectedRequest && (
                        <Box sx={{ textAlign: 'center', py: 2 }}>
                            <Typography variant="h6">{selectedRequest.name}</Typography>
                            <Typography color="textSecondary" gutterBottom>{selectedRequest.region}</Typography>

                            <Paper variant="outlined" sx={{ p: 2, my: 3, bgcolor: '#f8fafc', position: 'relative' }}>
                                <Typography variant="caption" display="block" color="textSecondary">License Document</Typography>

                                <Box
                                    onContextMenu={(e) => e.preventDefault()} // Disable right-click
                                    sx={{
                                        width: '100%',
                                        height: '200px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        border: '1px solid #ddd',
                                        borderRadius: 2,
                                        mb: 1,
                                        bgcolor: '#1a1a1a',
                                        color: '#fff',
                                        overflow: 'hidden',
                                        position: 'relative',
                                        userSelect: 'none', // Disable text selection/drag
                                        cursor: 'not-allowed'
                                    }}
                                >
                                    {/* Watermark Overlay Pattern */}
                                    <Box sx={{
                                        position: 'absolute',
                                        inset: 0,
                                        opacity: 0.1,
                                        pointerEvents: 'none',
                                        backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, #fff 10px, #fff 11px)'
                                    }} />

                                    <Typography
                                        sx={{
                                            position: 'absolute',
                                            transform: 'rotate(-30deg)',
                                            opacity: 0.1,
                                            fontSize: '2.5rem',
                                            fontWeight: '900',
                                            color: 'white',
                                            pointerEvents: 'none',
                                            zIndex: 2
                                        }}
                                    >
                                        OFFICIAL USE ONLY
                                    </Typography>

                                    {/* Document Content */}
                                    <Box sx={{ zIndex: 1, textAlign: 'center', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {selectedRequest.licenseData ? (
                                            selectedRequest.licenseData.startsWith("data:application/pdf") ? (
                                                <object
                                                    data={selectedRequest.licenseData + "#toolbar=0&navpanes=0"}
                                                    type="application/pdf"
                                                    width="100%"
                                                    height="100%"
                                                    style={{ pointerEvents: 'none' }} // Disable interaction in preview to force secure full view
                                                >
                                                    <Typography variant="caption" color="textSecondary">PDF Document</Typography>
                                                </object>
                                            ) : (
                                                <img
                                                    src={selectedRequest.licenseData}
                                                    alt="Document"
                                                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                                                />
                                            )
                                        ) : (
                                            <Box>
                                                <Typography variant="h6" color="primary.light">
                                                    {selectedRequest.license}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" display="block">
                                                    (Preview Not Available)
                                                </Typography>
                                            </Box>
                                        )}
                                    </Box>
                                </Box>

                                {selectedRequest.licenseData && (
                                    <Button
                                        fullWidth
                                        variant="outlined"
                                        size="small"
                                        onClick={() => setFullViewOpen(true)}
                                        sx={{ mt: 1 }}
                                    >
                                        View Full Document
                                    </Button>
                                )}

                                <Typography variant="caption" color="error.main" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 1, gap: 0.5 }}>
                                    <VerifiedUserIcon sx={{ fontSize: 14 }} /> Secure Viewer: Downloads Disabled
                                </Typography>
                            </Paper>

                            <DialogContentText>
                                Please verify the submitted documents carefully. This action cannot be undone.
                            </DialogContentText>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3, justifyContent: 'space-between' }}>
                    <Button
                        onClick={() => handleVerify(selectedRequest, 'rejected')}
                        color="error"
                        variant="outlined"
                        startIcon={<CloseIcon />}
                    >
                        Reject Application
                    </Button>
                    <Button
                        onClick={() => handleVerify(selectedRequest, 'approved')}
                        color="success"
                        variant="contained"
                        startIcon={<CheckIcon />}
                    >
                        Approve & Verify
                    </Button>
                </DialogActions>
            </Dialog>

            {/* FULL SCREEN VIEWER DIALOG */}
            <Dialog
                open={fullViewOpen}
                onClose={() => setFullViewOpen(false)}
                maxWidth="lg"
                fullWidth
                PaperProps={{
                    sx: { bgcolor: '#000', color: '#fff', borderRadius: 0, m: 0, maxHeight: '100vh', height: '100%' }
                }}
            >
                <Box sx={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#111' }}>
                        <Typography variant="h6">Secure Document Viewer</Typography>
                        <Button color="inherit" onClick={() => setFullViewOpen(false)} startIcon={<CloseIcon />}>Close</Button>
                    </Box>

                    <Box
                        sx={{ flexGrow: 1, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        onContextMenu={(e) => e.preventDefault()}
                    >
                        {/* Watermark Overlay Pattern */}
                        <Box sx={{
                            position: 'absolute',
                            inset: 0,
                            opacity: 0.05,
                            pointerEvents: 'none',
                            backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, #fff 10px, #fff 11px)',
                            zIndex: 2
                        }} />

                        <Typography
                            sx={{
                                position: 'absolute',
                                transform: 'rotate(-30deg)',
                                opacity: 0.1,
                                fontSize: '4rem',
                                fontWeight: '900',
                                color: 'white',
                                pointerEvents: 'none',
                                zIndex: 2
                            }}
                        >
                            OFFICIAL USE ONLY
                        </Typography>

                        {selectedRequest && selectedRequest.licenseData && (
                            selectedRequest.licenseData.startsWith("data:application/pdf") ? (
                                <object
                                    data={selectedRequest.licenseData + "#toolbar=0&navpanes=0&scrollbar=0"}
                                    type="application/pdf"
                                    width="100%"
                                    height="100%"
                                    style={{ border: 'none', background: '#333' }}
                                >
                                    <Typography color="error">PDF Viewer not supported in secure mode.</Typography>
                                </object>
                            ) : (
                                <img
                                    src={selectedRequest.licenseData}
                                    alt="Secure Doc"
                                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', userSelect: 'none' }}
                                />
                            )
                        )}
                    </Box>
                </Box>
            </Dialog>
        </Container>
    );
}
