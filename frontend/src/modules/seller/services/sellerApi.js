import axiosInstance from '@core/api/axios';

export const sellerApi = {
    login: (data) => axiosInstance.post('/seller/login', data),
    signup: (data) => axiosInstance.post('/seller/signup', data),
    sendVerificationOtp: (data) => axiosInstance.post('/seller/verification/send-otp', data),
    verifyVerificationOtp: (data) => axiosInstance.post('/seller/verification/verify-otp', data),
    // Shop opening hours + open / close switch
    getShopTiming: () => axiosInstance.get('/seller/shop-timing'),
    updateShopHours: (data) => axiosInstance.put('/seller/shop-timing', data),
    setShopStatus: (data) => axiosInstance.patch('/seller/shop-timing/status', data),
    // Flash Sales (own sales; every create/edit goes to admin for approval)
    getFlashSales: (params) => axiosInstance.get('/flash-sales/seller', { params }),
    createFlashSale: (data) => axiosInstance.post('/flash-sales/seller', data),
    updateFlashSale: (id, data) => axiosInstance.put(`/flash-sales/seller/${id}`, data),
    setFlashSaleActive: (id, isActive) => axiosInstance.patch(`/flash-sales/seller/${id}/active`, { isActive }),
    endFlashSale: (id) => axiosInstance.patch(`/flash-sales/seller/${id}/end`),
    deleteFlashSale: (id) => axiosInstance.delete(`/flash-sales/seller/${id}`),

    // Product expiry (own products)
    getExpiryProducts: (params) => axiosInstance.get('/products/expiry', { params }),
    updateProductExpiry: (id, data) => axiosInstance.patch(`/products/${id}/expiry`, data),

    // Products
    getProducts: (params) => axiosInstance.get('/products/seller/me', { params }),
    getProductById: (id) => axiosInstance.get(`/products/${id}`),
    createProduct: (data) => axiosInstance.post('/products', data),
    bulkCreateProducts: (data) => axiosInstance.post('/products/seller/me/bulk', data),
    updateProduct: (id, data) => axiosInstance.put(`/products/${id}`, data),
    deleteProduct: (id) => axiosInstance.delete(`/products/${id}`),

    // Categories (Public)
    getCategories: () => axiosInstance.get('/admin/categories'),
    getCategoryTree: () => axiosInstance.get('/admin/categories?tree=true'),

    // Others
    getStats: (range) => axiosInstance.get('/seller/stats', { params: { range } }),
    getTopProducts: (params) => axiosInstance.get('/seller/top-products', { params }),
    getOrders: (params) => axiosInstance.get('/orders/seller-orders', { params }),
    updateOrderStatus: (orderId, data) => axiosInstance.put(`/orders/status/${orderId}`, data),
    processToDelivery: (orderId) => axiosInstance.post(`/orders/${orderId}/process-delivery`),
    getEarnings: () => axiosInstance.get('/seller/earnings'),
    getWalletSummary: () => axiosInstance.get('/seller/wallet/summary'),
    getProfile: () => axiosInstance.get('/seller/profile'),
    updateProfile: (data) => axiosInstance.put('/seller/profile', data),

    // Stock
    adjustStock: (data) => axiosInstance.post('/products/adjust-stock', data),
    getStockHistory: () => axiosInstance.get('/products/stock-history'),

    // Notifications
    getNotifications: () => axiosInstance.get('/notifications'),
    markNotificationRead: (id) => axiosInstance.put(`/notifications/${id}/read`),
    markAllNotificationsRead: () => axiosInstance.put('/notifications/mark-all-read'),

    // Offer notifications to the seller's own customers
    getPromotions: () => axiosInstance.get('/seller/promotions'),
    sendPromotion: (data) => axiosInstance.post('/seller/promotions', data),
    uploadPromotionImage: (file) => {
        const form = new FormData();
        form.append('file', file);
        return axiosInstance.post('/media/upload', form, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },

    // Money Requests
    requestWithdrawal: (data) => axiosInstance.post('/seller/request-withdrawal', data),

    // Returns
    getReturns: (params) => axiosInstance.get('/orders/seller-returns', { params }),
    getReturnDetails: (orderId) => axiosInstance.get(`/orders/${orderId}/returns`),
    approveReturn: (orderId, data) => axiosInstance.put(`/orders/returns/${orderId}/approve`, data),
    rejectReturn: (orderId, data) => axiosInstance.put(`/orders/returns/${orderId}/reject`, data),
    assignReturnDelivery: (orderId, data) => axiosInstance.put(`/orders/returns/${orderId}/assign-delivery`, data),

    // Legal Pages
    getLegalPage: (role, type) => axiosInstance.get(`/legal/${role}/${type}`),
};
