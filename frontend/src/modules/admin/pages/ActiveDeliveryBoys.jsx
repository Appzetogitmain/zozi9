import React, { useState, useMemo } from 'react';
import Card from '@shared/components/ui/Card';
import Badge from '@shared/components/ui/Badge';
import {
    Users,
    UserCheck,
    Activity,
    Trophy,
    Search,
    Filter,
    Plus,
    MoreVertical,
    Phone,
    MapPin,
    Truck,
    User,
    Star,
    DollarSign,
    ShieldCheck,
    XCircle,
    Pencil,
    Trash2,
    Eye,
    X,
    FileText,
    ExternalLink,
    Landmark,
    CheckCircle2,
    AlertCircle,
    ShieldAlert
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import Pagination from '@shared/components/ui/Pagination';
import { adminApi } from '../services/adminApi';

const ActiveDeliveryBoys = () => {
    const [riders, setRiders] = useState([]);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedRider, setSelectedRider] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isOnboardModalOpen, setIsOnboardModalOpen] = useState(false);
    const [viewingRider, setViewingRider] = useState(null);

    // Form states
    const [formState, setFormState] = useState({
        name: '', phone: '', email: '', vehicle: '', vehicleNum: '', location: ''
    });

    // Fetch Riders
    const fetchRiders = async (requestedPage = 1) => {
        setIsLoading(true);
        try {
            const params = { page: requestedPage, limit: pageSize };
            if (searchTerm.trim()) params.search = searchTerm.trim();
            if (statusFilter !== 'all') params.status = statusFilter;

            const response = await adminApi.getDeliveryPartners(params);
            const payload = response.data.result || {};
            const data = Array.isArray(payload.items) ? payload.items : (response.data.results || response.data.result || []);

            const mappedRiders = data.map(r => ({
                id: r._id,
                name: r.name,
                phone: r.phone,
                email: r.email || '',
                address: r.address || '',
                avatar: r.profileImage || '',
                status: r.isOnline ? 'available' : 'offline',
                isVerified: Boolean(r.isVerified),
                vehicle: r.vehicleType || 'N/A',
                vehicleNum: r.vehicleNumber || 'N/A',
                drivingLicenseNumber: r.drivingLicenseNumber || '',
                accountHolder: r.accountHolder || '',
                accountNumber: r.accountNumber || '',
                ifsc: r.ifsc || '',
                documents: r.documents || {},
                emergencyContacts: Array.isArray(r.emergencyContacts) ? r.emergencyContacts : [],
                rating: 4.5, // Mock rating for now
                totalOrders: 0, // Mock total orders
                todayEarnings: 0, // Mock earnings
                location: r.currentArea || 'Unknown',
                lastSync: r.lastLocationAt ? new Date(r.lastLocationAt).toLocaleString() : 'N/A',
                lastLogin: r.lastLogin ? new Date(r.lastLogin).toLocaleString() : 'N/A',
                joinDate: r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'N/A'
            }));

            setRiders(mappedRiders);
            setTotal(typeof payload.total === 'number' ? payload.total : mappedRiders.length);
            setPage(typeof payload.page === 'number' ? payload.page : requestedPage);
        } catch (error) {
            console.error('Fetch Riders Error:', error);
            toast.error('Failed to fetch delivery partners');
        } finally {
            setIsLoading(false);
        }
    };

React.useEffect(() => {
    const timer = setTimeout(() => {
        fetchRiders(1);
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
}, [pageSize, searchTerm, statusFilter]);

// Filtering logic
const filteredRiders = useMemo(() => {
    return riders.filter(r => {
        const matchesSearch = r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.phone.includes(searchTerm);
        const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
        return matchesSearch && matchesStatus;
    });
}, [riders, searchTerm, statusFilter]);

const handleAction = (type, rider) => {
    if (type === 'view') {
        setViewingRider(rider);
    } else if (type === 'edit') {
        setFormState(rider);
        setSelectedRider(rider);
        setIsEditModalOpen(true);
    } else if (type === 'delete') {
        if (window.confirm(`Are you sure you want to deactivate ${rider.name}?`)) {
            setRiders(riders.filter(r => r.id !== rider.id));
        }
    }
};

const handleOnboardSubmit = (e) => {
    e.preventDefault();
    const newRider = {
        ...formState,
        id: 'r' + (riders.length + 1),
        status: 'offline',
        rating: 5.0,
        totalOrders: 0,
        todayEarnings: 0,
        lastSync: 'Just now',
        joinDate: new Date().toLocaleDateString()
    };
    setRiders([newRider, ...riders]);
    setIsOnboardModalOpen(false);
    setFormState({ name: '', phone: '', email: '', vehicle: '', vehicleNum: '', location: '' });
};

const handleEditSubmit = (e) => {
    e.preventDefault();
    setRiders(riders.map(r => r.id === selectedRider.id ? { ...r, ...formState } : r));
    setIsEditModalOpen(false);
    setSelectedRider(null);
};

const stats = [
    { label: 'Total Riders', value: riders.length, color: 'indigo', icon: Users, description: 'Total fleet size' },
    { label: 'Available', value: riders.filter(r => r.status === 'available').length, color: 'emerald', icon: UserCheck, description: 'Ready for orders' },
    { label: 'Busy (On Task)', value: riders.filter(r => r.status === 'busy').length, color: 'amber', icon: Activity, description: 'Currently delivering' },
    { label: 'Top Earners', value: riders.filter(r => r.rating >= 4.5).length, color: 'rose', icon: Trophy, description: 'High performance' },
];

return (
    <div className="ds-section-spacing animate-in fade-in duration-700">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
                <h1 className="ds-h1 flex items-center gap-3">
                    Delivery Boys
                    <div className="h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
                </h1>
                <p className="ds-description mt-1">Manage all your active delivery partners here.</p>
            </div>
            <button
                onClick={() => setIsOnboardModalOpen(true)}
                className="flex items-center space-x-2 bg-slate-900 text-white px-6 py-3.5 rounded-2xl text-xs font-bold hover:bg-slate-800 transition-all shadow-xl hover:shadow-slate-200 active:scale-95 group"
            >
                <Plus className="h-4 w-4 group-hover:rotate-90 transition-transform" />
                <span>ADD NEW RIDER</span>
            </button>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, idx) => (
                <Card key={idx} className="p-6 border-none shadow-xl ring-1 ring-slate-100 hover:ring-primary/20 transition-all group overflow-hidden relative">
                    <div className="flex justify-between items-start relative z-10">
                        <div>
                            <p className="ds-label mb-2">{stat.label}</p>
                            <h3 className="ds-stat-medium">{stat.value}</h3>
                        </div>
                        <div className={cn(
                            "p-3 rounded-2xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-lg",
                            stat.color === 'indigo' ? "bg-brand-500/10 text-brand-600 shadow-brand-100" :
                                stat.color === 'emerald' ? "bg-brand-500/10 text-brand-600 shadow-brand-100" :
                                    stat.color === 'amber' ? "bg-amber-500/10 text-amber-600 shadow-amber-100" :
                                        "bg-rose-500/10 text-rose-600 shadow-rose-100"
                        )}>
                            <stat.icon className="h-5 w-5" strokeWidth={2.5} />
                        </div>
                    </div>
                    {/* Decorative background element */}
                    <div className="absolute -bottom-6 -right-6 h-24 w-24 bg-slate-50 rounded-full group-hover:scale-150 transition-transform duration-700" />
                </Card>
            ))}
        </div>

        {/* Filters & Search Section */}
        <Card className="p-4 border-none shadow-sm ring-1 ring-slate-100 bg-white/50 backdrop-blur-xl">
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-500 group-focus-within:text-primary transition-colors" />
                    <input
                        type="text"
                        placeholder="Search by name or phone number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3.5 bg-slate-100/50 border-none rounded-2xl text-xs font-semibold outline-none focus:ring-2 focus:ring-primary/10 transition-all"
                    />
                </div>
                <div className="flex items-center gap-3">
                    <div className="bg-slate-100/50 p-1 rounded-2xl flex items-center">
                        {['all', 'available', 'busy', 'offline'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setStatusFilter(status)}
                                className={cn(
                                    "px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all",
                                    statusFilter === status
                                        ? "bg-white text-slate-900 shadow-sm"
                                        : "text-slate-500 hover:text-slate-600"
                                )}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                    <button className="p-3.5 bg-white ring-1 ring-slate-200 rounded-2xl text-slate-600 hover:text-primary hover:ring-primary/30 transition-all shadow-sm">
                        <Filter className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </Card>

        {/* Riders Grid View */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 relative min-h-[300px]">
            {isLoading && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/50 backdrop-blur-sm rounded-3xl">
                    <div className="flex flex-col items-center gap-3">
                        <div className="h-10 w-10 border-4 border-slate-200 border-t-primary rounded-full animate-spin" />
                        <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Fetching fleet...</p>
                    </div>
                </div>
            )}
            <AnimatePresence mode='popLayout'>
                {!isLoading && filteredRiders.length === 0 ?
                    <div className="col-span-full py-20 text-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                        <User className="h-10 w-10 text-slate-400 mx-auto mb-4" />
                        <p className="text-sm font-bold text-slate-500">No delivery partners found matching your filters.</p>
                    </div>
                    :
                    filteredRiders.map((rider) => (
                        <motion.div
                            layout
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            key={rider.id}
                        >
                            <Card className="group border-none shadow-xl ring-1 ring-slate-100 hover:ring-primary/20 transition-all overflow-hidden bg-white">
                                <div className="p-6 space-y-5">
                                    {/* Rider Top Header */}
                                    <div className="flex justify-between items-start">
                                        <div className="flex gap-4">
                                            <div className="relative">
                                                <img 
                                                   src={rider.avatar && !rider.avatar.includes('emoji') && !rider.avatar.includes('avatar') ? rider.avatar : "https://cdn-icons-png.flaticon.com/512/149/149071.png"} 
                                                   alt="" 
                                                   className="h-14 w-14 rounded-lg bg-gray-100 ring-2 ring-white shadow-sm object-cover group-hover:scale-105 transition-transform" 
                                                />
                                                <div className={cn(
                                                    "absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-4 border-white shadow-sm",
                                                    rider.status === 'available' ? 'bg-brand-500' :
                                                        rider.status === 'busy' ? 'bg-amber-500' : 'bg-slate-300'
                                                )} />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-black text-slate-900 group-hover:text-primary transition-colors">{rider.name}</h4>
                                                <div className="flex items-center gap-1.5 mt-1 text-slate-500">
                                                    <Phone className="h-3 w-3" />
                                                    <span className="text-xs font-bold">{rider.phone}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 bg-amber-50 text-amber-600 px-2 py-1 rounded-lg">
                                            <Star className="h-3 w-3 fill-current" />
                                            <span className="text-xs font-black">{rider.rating}</span>
                                        </div>
                                    </div>

                                    {/* Metrics Row */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-slate-50 p-3 rounded-2xl">
                                            <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1.5">Today Earnings</p>
                                            <div className="flex items-center gap-1.5">
                                                <DollarSign className="h-3.5 w-3.5 text-brand-500" />
                                                <span className="text-xs font-black text-slate-900">₹{rider.todayEarnings}</span>
                                            </div>
                                        </div>
                                        <div className="bg-slate-50 p-3 rounded-2xl">
                                            <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1.5">Total Success</p>
                                            <div className="flex items-center gap-1.5">
                                                <ShieldCheck className="h-3.5 w-3.5 text-brand-500" />
                                                <span className="text-xs font-black text-slate-900">{rider.totalOrders} Deliv.</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Location & Vehicle */}
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-slate-500">
                                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                                            <span className="text-xs font-semibold truncate">{rider.location}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-slate-500">
                                            <Truck className="h-3.5 w-3.5 shrink-0" />
                                            <span className="text-xs font-semibold truncate">{rider.vehicle} • <span className="text-slate-900 font-bold">{rider.vehicleNum}</span></span>
                                        </div>
                                    </div>

                                    {/* Action Footer */}
                                    <div className="pt-2 flex items-center gap-2">
                                        <button
                                            onClick={() => handleAction('view', rider)}
                                            className="flex-1 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-lg shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center gap-2"
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                            VIEW PROFILE
                                        </button>
                                        <button
                                            onClick={() => handleAction('edit', rider)}
                                            className="p-2.5 bg-slate-100 text-slate-600 rounded-xl hover:bg-brand-50 hover:text-brand-600 transition-all"
                                        >
                                            <Pencil className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={() => handleAction('delete', rider)}
                                            className="p-2.5 bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-all"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    ))
                }
            </AnimatePresence>
        </div>
        <div className="mt-6 flex justify-center">
            <Pagination
                page={page}
                totalPages={Math.ceil(total / pageSize) || 1}
                total={total}
                pageSize={pageSize}
                onPageChange={(p) => fetchRiders(p)}
                onPageSizeChange={(newSize) => {
                    setPageSize(newSize);
                    setPage(1);
                }}
                loading={isLoading}
            />
        </div>

        {/* Profile Detail Modal */}
        <AnimatePresence>
            {viewingRider && (() => {
                const docLabels = {
                    aadhar: 'Aadhaar Card',
                    pan: 'PAN Card',
                    drivingLicense: 'Driving License',
                };
                const rawDocs = viewingRider.documents && typeof viewingRider.documents === 'object'
                    ? viewingRider.documents
                    : {};
                const docKeys = [
                    'aadhar',
                    'pan',
                    'drivingLicense',
                    ...Object.keys(rawDocs).filter((k) => !docLabels[k] && rawDocs[k]),
                ];
                const idProofs = docKeys.map((key) => {
                    const value = String(rawDocs[key] || '').trim();
                    const isUrl = /^https?:\/\//i.test(value);
                    const isPdf = isUrl && /\.pdf(\?|$)/i.test(value);
                    return {
                        key,
                        label: docLabels[key] || key.replace(/([A-Z])/g, ' $1').trim(),
                        value,
                        isUrl,
                        isPdf,
                        isImage: isUrl && !isPdf,
                    };
                });

                return (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
                        onClick={() => setViewingRider(null)}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto relative z-10 bg-white rounded-2xl shadow-2xl"
                    >
                        <div className="p-6 sm:p-8 space-y-6">
                            {/* Header */}
                            <div className="flex justify-between items-start gap-4">
                                <div className="flex gap-5 items-center">
                                    <img
                                        src={viewingRider.avatar && !viewingRider.avatar.includes('emoji') && !viewingRider.avatar.includes('avatar') ? viewingRider.avatar : "https://cdn-icons-png.flaticon.com/512/149/149071.png"}
                                        alt={viewingRider.name}
                                        className="h-20 w-20 sm:h-24 sm:w-24 rounded-xl bg-gray-100 ring-4 ring-slate-50 shadow-xl object-cover shrink-0"
                                    />
                                    <div>
                                        <h2 className="ds-h1">{viewingRider.name}</h2>
                                        <div className="flex flex-wrap items-center gap-2 mt-2">
                                            <Badge variant={viewingRider.status === 'available' ? 'success' : viewingRider.status === 'busy' ? 'warning' : 'neutral'} className="uppercase font-black text-xs px-3">
                                                {viewingRider.status}
                                            </Badge>
                                            <Badge variant={viewingRider.isVerified ? 'success' : 'warning'} className="uppercase font-black text-xs px-3 inline-flex items-center gap-1">
                                                {viewingRider.isVerified ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                                                {viewingRider.isVerified ? 'Verified' : 'Unverified'}
                                            </Badge>
                                            <span className="text-xs font-bold text-slate-500">Rider ID: RD-00{String(viewingRider.id || '').slice(1)}</span>
                                        </div>
                                    </div>
                                </div>
                                <button onClick={() => setViewingRider(null)} className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all shrink-0">
                                    <XCircle className="h-6 w-6 text-slate-500" />
                                </button>
                            </div>

                            {/* Personal & Vehicle Details */}
                            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 p-5 bg-slate-50 rounded-2xl">
                                <div className="space-y-1">
                                    <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Contact Number</p>
                                    <p className="text-sm font-bold text-slate-900">{viewingRider.phone || 'N/A'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Email Address</p>
                                    <p className="text-sm font-bold text-slate-900 break-all">{viewingRider.email || 'N/A'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Fleet Partner Since</p>
                                    <p className="text-sm font-bold text-slate-900">{viewingRider.joinDate || 'N/A'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Vehicle Assigned</p>
                                    <p className="text-sm font-bold text-slate-900 capitalize">{viewingRider.vehicle || 'N/A'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Registration No.</p>
                                    <p className="text-sm font-bold text-slate-900">{viewingRider.vehicleNum || 'N/A'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Driving License No.</p>
                                    <p className="text-sm font-bold text-slate-900">{viewingRider.drivingLicenseNumber || 'N/A'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Last Synced Area</p>
                                    <p className="text-sm font-bold text-slate-900">{viewingRider.location || 'Unknown'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Last Login</p>
                                    <p className="text-sm font-bold text-slate-900">{viewingRider.lastLogin || 'N/A'}</p>
                                </div>
                                <div className="space-y-1 col-span-2 lg:col-span-3">
                                    <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Address</p>
                                    <p className="text-sm font-bold text-slate-900">{viewingRider.address || 'N/A'}</p>
                                </div>
                            </div>

                            {/* ID Proofs & Documents */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-2">
                                        <FileText className="h-4 w-4 text-primary" />
                                        ID Proofs & Documents
                                    </h3>
                                    <span className="text-xs font-bold text-slate-500">
                                        {idProofs.filter((d) => Boolean(d.value)).length} / {idProofs.length} uploaded
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    {idProofs.map((doc) => (
                                        <div
                                            key={doc.key}
                                            className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col"
                                        >
                                            <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-2">
                                                <span className="text-xs font-black text-slate-700 truncate">{doc.label}</span>
                                                <span className={cn(
                                                    "text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0",
                                                    doc.value ? "bg-emerald-50 text-emerald-700" : "bg-slate-200 text-slate-500"
                                                )}>
                                                    {doc.value ? 'Uploaded' : 'Missing'}
                                                </span>
                                            </div>
                                            {doc.isImage ? (
                                                <a
                                                    href={doc.value}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="block relative group bg-slate-100 h-36 overflow-hidden"
                                                >
                                                    <img
                                                        src={doc.value}
                                                        alt={doc.label}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/40 transition-colors flex items-center justify-center">
                                                        <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-slate-900 text-xs font-bold shadow">
                                                            <ExternalLink className="h-3.5 w-3.5" />
                                                            View
                                                        </span>
                                                    </div>
                                                </a>
                                            ) : doc.isPdf ? (
                                                <a
                                                    href={doc.value}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="h-36 flex flex-col items-center justify-center gap-2 bg-slate-50 hover:bg-slate-100 transition-colors p-4 text-center"
                                                >
                                                    <FileText className="h-8 w-8 text-rose-500" />
                                                    <span className="text-xs font-bold text-slate-700">PDF Document</span>
                                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-primary">
                                                        <ExternalLink className="h-3 w-3" />
                                                        Open PDF
                                                    </span>
                                                </a>
                                            ) : doc.value ? (
                                                <div className="h-36 flex items-center justify-center p-4 bg-slate-50 text-center">
                                                    <p className="text-xs font-bold text-slate-700 break-all">{doc.value}</p>
                                                </div>
                                            ) : (
                                                <div className="h-36 flex flex-col items-center justify-center gap-1.5 bg-slate-50/70 p-4 text-center">
                                                    <AlertCircle className="h-6 w-6 text-slate-300" />
                                                    <p className="text-xs font-semibold text-slate-400">Not uploaded</p>
                                                </div>
                                            )}
                                            {doc.isUrl && (
                                                <a
                                                    href={doc.value}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="px-3.5 py-2 border-t border-slate-100 text-xs font-bold text-primary hover:bg-slate-50 flex items-center justify-center gap-1.5 transition-colors"
                                                >
                                                    <ExternalLink className="h-3.5 w-3.5" />
                                                    Open Full Size
                                                </a>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Bank Details */}
                            <div className="space-y-3">
                                <h3 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-2">
                                    <Landmark className="h-4 w-4 text-primary" />
                                    Bank Details
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-2xl">
                                    <div className="space-y-1">
                                        <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Account Holder</p>
                                        <p className="text-sm font-bold text-slate-900">{viewingRider.accountHolder || 'N/A'}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Account Number</p>
                                        <p className="text-sm font-bold text-slate-900 font-mono">{viewingRider.accountNumber || 'N/A'}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">IFSC Code</p>
                                        <p className="text-sm font-bold text-slate-900 font-mono">{viewingRider.ifsc || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Emergency Contacts */}
                            {viewingRider.emergencyContacts?.length > 0 && (
                                <div className="space-y-3">
                                    <h3 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-2">
                                        <ShieldAlert className="h-4 w-4 text-amber-600" />
                                        Emergency Contacts
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {viewingRider.emergencyContacts.map((contact, idx) => (
                                            <div key={contact.id || idx} className="p-3.5 bg-amber-50/60 border border-amber-100 rounded-xl flex items-center justify-between gap-3">
                                                <span className="text-xs font-bold text-slate-900">{contact.name || 'N/A'}</span>
                                                <span className="text-xs font-bold text-slate-700">{contact.phone || 'N/A'}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Metrics */}
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-5 bg-slate-50 rounded-xl">
                                <div className="text-center">
                                    <p className="text-xs font-black text-slate-500 uppercase mb-1">Lifetime Rating</p>
                                    <div className="flex justify-center items-center gap-1">
                                        <Star className="h-4 w-4 text-amber-700 fill-current" />
                                        <span className="text-lg font-black text-slate-900">{viewingRider.rating}</span>
                                    </div>
                                </div>
                                <div className="text-center border-l border-slate-200">
                                    <p className="text-xs font-black text-slate-500 uppercase mb-1">Fleet Rank</p>
                                    <span className="text-lg font-black text-slate-900">#42</span>
                                </div>
                                <div className="text-center border-l border-slate-200">
                                    <p className="text-xs font-black text-slate-500 uppercase mb-1">Total Deliveries</p>
                                    <span className="text-lg font-black text-slate-900 text-brand-600">{viewingRider.totalOrders}</span>
                                </div>
                                <div className="text-center border-l border-slate-200">
                                    <p className="text-xs font-black text-slate-500 uppercase mb-1">Wallet Creds</p>
                                    <span className="text-lg font-black text-slate-900 text-brand-600">₹4,250</span>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button className="flex-1 py-4 bg-slate-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest shadow-xl active:scale-95 transition-all">
                                    Send Message
                                </button>
                                <button
                                    onClick={() => handleAction('delete', viewingRider)}
                                    className="px-6 py-4 bg-rose-50 text-rose-600 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-rose-100 transition-all active:scale-95"
                                >
                                    DEACTIVATE
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
                );
            })()}
        </AnimatePresence>

        {/* Onboard / Edit Modal */}
        <AnimatePresence>
            {(isOnboardModalOpen || isEditModalOpen) && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-slate-900/60 backdrop-blur-lg"
                        onClick={() => {
                            setIsOnboardModalOpen(false);
                            setIsEditModalOpen(false);
                        }}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 30 }}
                        className="w-full max-w-lg relative z-[120] bg-white rounded-2xl p-5 shadow-3xl"
                    >
                        <h3 className="ds-h2 mb-2">
                            {isEditModalOpen ? 'Edit Rider' : 'Add New Rider'}
                        </h3>
                        <p className="ds-label mt-1 text-slate-500">
                            {isEditModalOpen ? 'Update rider details below.' : 'Enter details to register a new delivery partner.'}
                        </p>

                        <form onSubmit={isEditModalOpen ? handleEditSubmit : handleOnboardSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 gap-5">
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Full Identity Name</label>
                                    <input
                                        required
                                        type="text"
                                        value={formState.name}
                                        onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-slate-50 border-none rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-primary/10 transition-all"
                                        placeholder="e.g. Rahul Sharma"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Secure Contact</label>
                                        <input
                                            required
                                            type="text"
                                            value={formState.phone}
                                            onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                                            className="w-full px-5 py-3.5 bg-slate-50 border-none rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-primary/10 transition-all"
                                            placeholder="+91..."
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Work Vehicle</label>
                                        <select
                                            required
                                            value={formState.vehicle}
                                            onChange={(e) => setFormState({ ...formState, vehicle: e.target.value })}
                                            className="w-full px-5 py-3.5 bg-slate-50 border-none rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-primary/10 transition-all appearance-none"
                                        >
                                            <option value="">Select Vehicle</option>
                                            <option>Two Wheeler</option>
                                            <option>Electric Scooter</option>
                                            <option>Cycle</option>
                                            <option>Three Wheeler</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Registration Vehicle No.</label>
                                    <input
                                        required
                                        type="text"
                                        value={formState.vehicleNum}
                                        onChange={(e) => setFormState({ ...formState, vehicleNum: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-slate-50 border-none rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-primary/10 transition-all"
                                        placeholder="e.g. MH-12-AB-0000"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Assigned Operational Area</label>
                                    <input
                                        required
                                        type="text"
                                        value={formState.location}
                                        onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-slate-50 border-none rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-primary/10 transition-all"
                                        placeholder="e.g. Bandra West, Mumbai"
                                    />
                                </div>
                            </div>

                            <button type="submit" className="w-full py-4.5 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-2xl hover:bg-slate-800 transition-all transform active:scale-[0.98] mt-4">
                                {isEditModalOpen ? 'SAVE CHANGES' : 'ADD RIDER'}
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    </div>
);
};

export default ActiveDeliveryBoys;
