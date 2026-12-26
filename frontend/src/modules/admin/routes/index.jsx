import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "@shared/layout/DashboardLayout";
import { useSupportUnread } from "@core/context/SupportUnreadContext";
import { useAuth } from "@core/context/AuthContext";
import {
  LayoutDashboard,
  Tag,
  Box,
  Building2,
  Truck,
  Wallet,
  Banknote,
  Receipt,
  CircleDollarSign,
  Users,
  HelpCircle,
  ClipboardList,
  RotateCcw,
  Settings,
  Terminal,
  Sparkles,
  User,
  Shield,
  ShieldAlert,
  Server,
  TrendingUp,
  Briefcase,
} from "lucide-react";

const Dashboard = React.lazy(() => import("../pages/Dashboard"));
const CategoryManagement = React.lazy(
  () => import("../pages/CategoryManagement"),
);
const HeaderCategories = React.lazy(
  () => import("../pages/categories/HeaderCategories"),
);
const Level2Categories = React.lazy(
  () => import("../pages/categories/Level2Categories"),
);
const SubCategories = React.lazy(
  () => import("../pages/categories/SubCategories"),
);
const CategoryHierarchy = React.lazy(
  () => import("../pages/categories/CategoryHierarchy"),
);
const ProductManagement = React.lazy(
  () => import("../pages/ProductManagement"),
);
const ActiveSellers = React.lazy(() => import("../pages/ActiveSellers"));
const PendingSellers = React.lazy(() => import("../pages/PendingSellers"));
const SellerLocations = React.lazy(() => import("../pages/SellerLocations"));
const ActiveDeliveryBoys = React.lazy(
  () => import("../pages/ActiveDeliveryBoys"),
);
const PendingDeliveryBoys = React.lazy(
  () => import("../pages/PendingDeliveryBoys"),
);
const DeliveryFunds = React.lazy(() => import("../pages/DeliveryFunds"));
const AdminWallet = React.lazy(() => import("../pages/AdminWallet"));
const WithdrawalRequests = React.lazy(
  () => import("../pages/WithdrawalRequests"),
);
const SellerTransactions = React.lazy(
  () => import("../pages/SellerTransactions"),
);
const CashCollection = React.lazy(() => import("../pages/CashCollection"));
const CustomerManagement = React.lazy(
  () => import("../pages/CustomerManagement"),
);
const CustomerDetail = React.lazy(() => import("../pages/CustomerDetail"));
const AdminUsersManagement = React.lazy(() => import("../pages/AdminUsersManagement"));
const RolesManagement = React.lazy(() => import("../pages/RolesManagement"));
const LoginHistory = React.lazy(() => import("../pages/LoginHistory"));
const ProductSalesReport = React.lazy(() => import("../pages/ProductSalesReport"));
const Profile = React.lazy(() => import("@/pages/Profile"));
const FAQManagement = React.lazy(() => import("../pages/FAQManagement"));
const OrdersList = React.lazy(() => import("../pages/OrdersList"));
const OrderDetail = React.lazy(() => import("../pages/OrderDetail"));
const Returns = React.lazy(() => import("../pages/Returns"));
const SellerDetail = React.lazy(() => import("../pages/SellerDetail"));
const SupportTickets = React.lazy(() => import("../pages/SupportTickets"));
const ReviewModeration = React.lazy(() => import("../pages/ReviewModeration"));
const FleetTracking = React.lazy(() => import("../pages/FleetTracking"));
const CouponManagement = React.lazy(() => import("../pages/CouponManagement"));
const SpinWinManagement = React.lazy(() => import("../pages/SpinWinManagement"));
const ReferralManagement = React.lazy(() => import("../pages/ReferralManagement"));
const ContentManager = React.lazy(() => import("../pages/ContentManager"));
const HeroCategoriesPerPage = React.lazy(() => import("../pages/HeroCategoriesPerPage"));
const NotificationComposer = React.lazy(
  () => import("../pages/NotificationComposer"),
);
const OffersManagement = React.lazy(
  () => import("../pages/OffersManagement"),
);
const OfferSectionsManagement = React.lazy(
  () => import("../pages/OfferSectionsManagement"),
);
const FlashSalesManagement = React.lazy(
  () => import("../pages/FlashSalesManagement"),
);
const ProductExpiry = React.lazy(() => import("../pages/ProductExpiry"));
const ShopByStoreManagement = React.lazy(
  () => import("../pages/ShopByStoreManagement"),
);
const AdminSettings = React.lazy(() => import("../pages/AdminSettings"));
const AdminProfile = React.lazy(() => import("../pages/AdminProfile"));
const AdminLegalPages = React.lazy(() => import("../pages/AdminLegalPages"));
const CareersManagement = React.lazy(() => import("../pages/CareersManagement"));
const MaintenanceMode = React.lazy(() => import("../pages/MaintenanceMode"));
const TimeSlotsManagement = React.lazy(() => import("../pages/TimeSlotsManagement"));
const EscalationDashboard = React.lazy(() => import("../pages/EscalationDashboard"));

const navItems = [
  {
    label: "Dashboard",
    path: "/admin",
    icon: LayoutDashboard,
    color: "indigo",
    end: true,
  },
  {
    label: "Categories",
    icon: Tag,
    color: "rose",
    children: [
      { label: "All Categories", path: "/admin/categories/hierarchy" },
      { label: "Header Categories", path: "/admin/categories/header" },
      { label: "Main Categories", path: "/admin/categories/level2" },
      { label: "Sub-Categories", path: "/admin/categories/sub" },
    ],
  },
  {
    label: "Products",
    icon: Box,
    color: "amber",
    children: [
      { label: "All Products", path: "/admin/products" },
      { label: "Low Stock", path: "/admin/products?stockStatus=low" },
      { label: "Product Expiry", path: "/admin/product-expiry" },
    ],
  },
  {
    label: "Marketing Tools",
    icon: Sparkles,
    color: "amber",
    children: [
      { label: "Create Sections", path: "/admin/experience-studio" },
      { label: "Hero & categories per page", path: "/admin/hero-categories" },
      { label: "Send Notifications", path: "/admin/notifications" },
      { label: "Coupons & Promos", path: "/admin/coupons" },
      { label: "Spin & Win", path: "/admin/spin-win" },
      { label: "Refer & Earn", path: "/admin/refer-earn" },
      { label: "Flash Sales", path: "/admin/flash-sales" },
      { label: "Offer Sections", path: "/admin/offer-sections" },
      { label: "Shop by Store", path: "/admin/shop-by-store" },
    ],
  },
  {
    label: "Customer Support",
    icon: Receipt,
    color: "emerald",
    children: [
      { label: "Help Tickets", path: "/admin/support-tickets" },
      { label: "Review Content", path: "/admin/moderation" },
    ],
  },
  {
    label: "Sellers",
    icon: Building2,
    color: "blue",
    children: [
      { label: "Active Sellers", path: "/admin/sellers/active" },
      { label: "Waiting for Review", path: "/admin/sellers/pending" },
      { label: "Seller Locations", path: "/admin/seller-locations" },
    ],
  },
  {
    label: "Delivery Drivers",
    icon: Truck,
    color: "emerald",
    children: [
      { label: "Active Drivers", path: "/admin/delivery-boys/active" },
      { label: "Waiting for Review", path: "/admin/delivery-boys/pending" },
      { label: "Track Drivers", path: "/admin/tracking" },
      { label: "Settings", path: "/admin/delivery/settings" },
    ],
  },
  {
    label: "Escalations",
    path: "/admin/escalations",
    icon: ShieldAlert,
    color: "rose",
  },
  {
    label: "Financial Center", path: "/admin/wallet", icon: Wallet, color: "violet" },
  {
    label: "Money Requests",
    path: "/admin/withdrawals",
    icon: Banknote,
    color: "cyan",
  },
  {
    label: "Seller Payments",
    path: "/admin/seller-transactions",
    icon: Receipt,
    color: "orange",
  },
  {
    label: "Collect Cash",
    path: "/admin/cash-collection",
    icon: CircleDollarSign,
    color: "green",
  },
  { label: "Customers", path: "/admin/customers", icon: Users, color: "sky" },
  { label: "FAQs", path: "/admin/faqs", icon: HelpCircle, color: "pink" },
  { label: "Careers", path: "/admin/careers", icon: Briefcase, color: "sky" },
  {
    label: "Orders",
    icon: ClipboardList,
    color: "fuchsia",
    children: [
      { label: "All Orders", path: "/admin/orders/all" },
      { label: "New Orders", path: "/admin/orders/pending" },
      { label: "Being Prepared", path: "/admin/orders/processed" },
      { label: "On the Way", path: "/admin/orders/out-for-delivery" },
      { label: "Delivered", path: "/admin/orders/delivered" },
      { label: "Cancelled", path: "/admin/orders/cancelled" },
      { label: "Returned", path: "/admin/orders/returned" },
      { label: "Return Requests", path: "/admin/returns" },
    ],
  },
  {
    label: "Fees & Charges",
    path: "/admin/billing",
    icon: RotateCcw,
    color: "red",
  },
  {
    label: "Settings",
    icon: Settings,
    color: "slate",
    children: [
      { label: "General Settings", path: "/admin/settings" },
      { label: "Maintenance Mode", path: "/admin/maintenance", icon: ShieldAlert },
      { label: "Time Slots", path: "/admin/time-slots" },
      { label: "Legal Pages", path: "/admin/legal" },
    ],
  },
  { label: "My Profile", path: "/admin/profile", icon: User, color: "indigo", isPublic: true },
  {
    label: "Analytics & Reports",
    icon: TrendingUp,
    color: "purple",
    children: [
      { label: "Product Sales", path: "/admin/product-sales" },
    ],
  },
  {
    label: "Admin Management",
    icon: Shield,
    color: "slate",
    children: [
      { label: "Admin Users", path: "/admin/admin-users" },
      { label: "Role Management", path: "/admin/roles" },
      { label: "Login History", path: "/admin/login-history" },
      { label: "Login History", path: "/admin/login-history" },
    ],
    isSuperAdminOnly: true,
  },
];

const BillingCharges = React.lazy(() => import("../pages/BillingCharges"));

const AdminRoutes = () => {
  const { totalUnread } = useSupportUnread();
  const { user } = useAuth();

  const navItemsWithBadges = React.useMemo(() => {
    let filteredItems = navItems;

    const isSuperAdmin = user?.isSuperAdmin || !user?.roleId;

    if (user && !isSuperAdmin) {
      const allowedModules = user.roleId?.modules || [];
      filteredItems = navItems.filter((item) => {
        if (item.isPublic) return true;
        if (item.isSuperAdminOnly) return false;
        return allowedModules.includes(item.label) || item.label === "Dashboard";
      });
    }

    const count = Number.isFinite(totalUnread) ? totalUnread : 0;
    if (count <= 0) return filteredItems;
    
    return filteredItems.map((item) => {
      if (item?.label !== "Customer Support") return item;
      return { ...item, badgeCount: count };
    });
  }, [totalUnread, user]);

  return (
    <DashboardLayout navItems={navItemsWithBadges} title="Admin Center">
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/admin-users" element={<AdminUsersManagement />} />
        <Route path="/roles" element={<RolesManagement />} />
        <Route path="/login-history" element={<LoginHistory />} />
        <Route path="/product-sales" element={<ProductSalesReport />} />
        <Route path="/profile" element={<AdminProfile />} />
        {/* Lazy routes for new sections */}
        <Route
          path="/categories"
          element={<Navigate to="/admin/categories/header" replace />}
        />
        <Route path="/categories/header" element={<HeaderCategories />} />
        <Route path="/categories/level2" element={<Level2Categories />} />
        <Route path="time-slots" element={<TimeSlotsManagement />} />
        <Route path="escalations" element={<EscalationDashboard />} />
        <Route path="categories/hierarchy" element={<CategoryHierarchy />} />
        <Route path="/categories/sub" element={<SubCategories />} />
        <Route path="/products" element={<ProductManagement />} />
        <Route path="/product-expiry" element={<ProductExpiry />} />
        <Route path="/sellers/active" element={<ActiveSellers />} />
        <Route path="/sellers/active/:id" element={<SellerDetail />} />
        <Route path="/support-tickets" element={<SupportTickets />} />
        <Route path="/moderation" element={<ReviewModeration />} />
        <Route path="/experience-studio" element={<ContentManager />} />
        <Route path="/hero-categories" element={<HeroCategoriesPerPage />} />
        <Route path="/notifications" element={<NotificationComposer />} />
        <Route path="/offers" element={<OffersManagement />} />
        <Route path="/offer-sections" element={<OfferSectionsManagement />} />
        <Route path="/shop-by-store" element={<ShopByStoreManagement />} />
        <Route path="/coupons" element={<CouponManagement />} />
        <Route path="/spin-win" element={<SpinWinManagement />} />
        <Route path="/refer-earn" element={<ReferralManagement />} />
        <Route path="/flash-sales" element={<FlashSalesManagement />} />
        <Route path="/sellers/pending" element={<PendingSellers />} />
        <Route path="/seller-locations" element={<SellerLocations />} />
        <Route path="/delivery-boys/active" element={<ActiveDeliveryBoys />} />
        <Route
          path="/delivery-boys/pending"
          element={<PendingDeliveryBoys />}
        />
        <Route path="/tracking" element={<FleetTracking />} />
        <Route path="/delivery/settings" element={<BillingCharges />} />
        <Route path="/delivery-funds" element={<DeliveryFunds />} />
        <Route path="/wallet" element={<AdminWallet />} />
        <Route path="/withdrawals" element={<WithdrawalRequests />} />
        <Route path="/seller-transactions" element={<SellerTransactions />} />
        <Route path="/cash-collection" element={<CashCollection />} />
        <Route path="/customers" element={<CustomerManagement />} />
        <Route path="/customers/:id" element={<CustomerDetail />} />
        <Route path="/faqs" element={<FAQManagement />} />
        <Route path="/orders/:status" element={<OrdersList />} />
        <Route path="/orders/view/:orderId" element={<OrderDetail />} />
        <Route path="/returns" element={<Returns />} />
        <Route path="/billing" element={<BillingCharges />} />
        <Route path="/settings" element={<AdminSettings />} />
        <Route path="/maintenance" element={<MaintenanceMode />} />
        <Route path="/time-slots" element={<TimeSlotsManagement />} />
        <Route path="/legal" element={<AdminLegalPages />} />
        <Route path="/careers" element={<CareersManagement />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </DashboardLayout>
  );
};

export default AdminRoutes;
