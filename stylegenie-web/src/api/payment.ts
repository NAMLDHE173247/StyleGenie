// ========================== paymentApi.ts ==========================

// ⚙️ Cấu hình API gốc (dùng biến môi trường hoặc fallback localhost)
const API_BASE =
    import.meta.env.VITE_API_BASE ?? "http://localhost:5082";

/* =========================================================
   🔧 Hàm xử lý phản hồi từ server
========================================================= */
async function handle<T>(res: Response): Promise<T> {
    const text = await res.text();

    if (!res.ok) {
        try {
            const err = JSON.parse(text);
            throw new Error(err?.message ?? text);
        } catch {
            throw new Error(text || res.statusText);
        }
    }

    if (!text) return {} as T;

    try {
        return JSON.parse(text) as T;
    } catch {
        return text as unknown as T;
    }
}

/* =========================================================
   🌐 Hàm gọi API chính (không token, không cookie)
========================================================= */
async function apiRequest<T>(
    path: string,
    options?: { method?: string; body?: any; headers?: Record<string, string> }
): Promise<T> {
    const { method = "GET", body, headers } = options ?? {};

    const finalHeaders: HeadersInit = {
        "Content-Type": "application/json",
        ...(headers ?? {}),
    };

    const res = await fetch(`${API_BASE}${path}`, {
        method,
        headers: finalHeaders,
        body:
            body && typeof body !== "string"
                ? JSON.stringify(body)
                : body,
    });

    return handle<T>(res);
}

/* =========================================================
   💳 Kiểu dữ liệu
========================================================= */
export type CreatePaymentRequest = {
    userId: number;
    planId: number;
    cancelUrl: string;
    returnUrl: string;
};

export type CreatePaymentResponse = {
    code: string;
    message: string;
    checkoutUrl: string;
    transactionId: number;
    planName: string;
    price: number;
};

export type TransactionResponse = {
    id: number;
    userId: number;
    planId: number;
    amount: number;
    status: string;
    payOsPaymentLinkId?: string | null;
    payOsCheckoutUrl?: string | null;
    createdAt: string;
};

/* =========================================================
   💸 Các API liên quan đến PayOS
========================================================= */
export const paymentApi = {
    // ✅ Tạo thanh toán mới (PayOS link)
    createPayment: (payload: CreatePaymentRequest) =>
        apiRequest<CreatePaymentResponse>("/api/PayOS/create", {
            method: "POST",
            body: payload,
        }),

    // ✅ Lấy danh sách giao dịch
    getTransactions: () =>
        apiRequest<TransactionResponse[]>("/api/PayOS/list", {
            method: "GET",
        }),

    // ✅ Test webhook thủ công (dành cho dev)
    testWebhook: (body: any) =>
        apiRequest("/api/PayOS/webhook", {
            method: "POST",
            body,
        }),

    // ✅ Kiểm tra trạng thái trả về
    checkReturnStatus: (orderCode: number, status: string) =>
        apiRequest<{ message: string; status: string }>(
            `/api/PayOS/return?orderCode=${orderCode}&status=${status}`,
            { method: "GET" }
        ),

    // ✅ Xác nhận thanh toán thành công
    confirmSuccess: (orderCode: number) =>
        apiRequest<{ message: string; status: string }>(
            `/api/PayOS/return?orderCode=${orderCode}&status=PAID`,
            { method: "GET" }
        ),

    // ✅ Xác nhận thanh toán bị hủy hoặc thất bại
    confirmCancel: (orderCode: number) =>
        apiRequest<{ message: string; status: string }>(
            `/api/PayOS/return?orderCode=${orderCode}&status=FAILED`,
            { method: "GET" }
        ),
};

/* =========================================================
   🧭 Tiện ích ngắn gọn
========================================================= */
export async function apiGet<T>(path: string): Promise<T> {
    return apiRequest<T>(path, { method: "GET" });
}

export async function apiPost<T>(path: string, body: any): Promise<T> {
    return apiRequest<T>(path, { method: "POST", body });
}

export async function apiPut<T>(path: string, body: any): Promise<T> {
    return apiRequest<T>(path, { method: "PUT", body });
}

export async function apiDelete<T>(path: string): Promise<T> {
    return apiRequest<T>(path, { method: "DELETE" });
}
