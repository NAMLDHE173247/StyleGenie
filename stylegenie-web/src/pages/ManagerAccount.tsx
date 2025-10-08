import { useEffect, useState } from "react";
import {
    adminService,
    type AdminUserInfo,
    type UserListResponse,
} from "../api/adminservice.ts";
import "../StyleCss/Pages/ManagerAccount.css";
import { InputNumber, Button, Space, message } from "antd";

/* =========================================================
   ✅ COMPONENT CON: CHỈNH SỐ DƯ NGƯỜI DÙNG
   ========================================================= */
const BalanceEditor: React.FC<{ id: number; value: number }> = ({ id, value }) => {
    const [val, setVal] = useState<number>(value);
    const [saving, setSaving] = useState(false);

    const updateBalance = async (newVal: number) => {
        setSaving(true);
        try {
            setVal(newVal);
            await adminService.updateUserBalance(id, newVal);
            message.success("Đã cập nhật số dư thành công!");
        } catch (err: unknown) {
            if (err instanceof Error) message.error(err.message);
            else message.error("Lỗi khi cập nhật số dư");
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (delta: number) => {
        const newValue = Math.max(0, val + delta);
        updateBalance(newValue);
    };

    return (
        <Space>
            <Button size="small" disabled={saving || val <= 0} onClick={() => handleChange(-1)}>
                −
            </Button>
            <InputNumber
                min={0}
                value={val}
                disabled={saving}
                style={{ width: 80, textAlign: "center" }}
                onChange={(v) => typeof v === "number" && updateBalance(v)}
            />
            <Button size="small" disabled={saving} onClick={() => handleChange(+1)}>
                +
            </Button>
        </Space>
    );
};

/* =========================================================
   ✅ COMPONENT CHÍNH: TRANG QUẢN LÝ NGƯỜI DÙNG
   ========================================================= */
export default function ManagerAccount() {
    const [users, setUsers] = useState<AdminUserInfo[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    // Bộ lọc & phân trang
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState("");
    const [role, setRole] = useState("");
    const [isActive, setIsActive] = useState<string>("");
    const [isVerified, setIsVerified] = useState<string>("");

    // ✅ Dữ liệu tổng hợp trạng thái user
    const [summary, setSummary] = useState<UserListResponse["statusSummary"] | null>(null);

    /* =========================================================
       ✅ GỌI API LẤY DANH SÁCH NGƯỜI DÙNG
       ========================================================= */
    const loadUsers = async () => {
        try {
            setLoading(true);
            const res = await adminService.getAllUsers({
                search: search || undefined,
                role: role || undefined,
                isActive: isActive === "" ? undefined : isActive === "true",
                isVerified: isVerified === "" ? undefined : isVerified === "true",
                page,
                pageSize: 10,
            });
            setUsers(res.data);
            setSummary(res.statusSummary); // ✅ Lưu thông tin tổng hợp
            setTotalPages(res.totalPages);
        } catch (err) {
            console.error("❌ Lỗi khi tải dữ liệu:", err);
            setError("Không thể tải danh sách người dùng!");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, search, role, isActive, isVerified]);

    /* =========================================================
       ✅ HÀM TIỆN ÍCH & CẬP NHẬT
       ========================================================= */
    const showSuccess = (msg: string) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(null), 2500);
    };

    const handleUpdateRole = async (id: number, newRole: string) => {
        await adminService.updateUserRole(id, newRole);
        showSuccess("✅ Cập nhật vai trò thành công!");
        loadUsers();
    };

    const handleUpdateActive = async (id: number, newStatus: boolean) => {
        await adminService.updateUserActive(id, newStatus);
        showSuccess("✅ Cập nhật trạng thái tài khoản thành công!");
        loadUsers();
    };

    const handleUpdateVerified = async (id: number, newStatus: boolean) => {
        await adminService.updateUserVerified(id, newStatus);
        showSuccess("✅ Cập nhật xác minh thành công!");
        loadUsers();
    };

    const handleClear = () => {
        setSearch("");
        setRole("");
        setIsActive("");
        setIsVerified("");
        setPage(1);
    };

    /* =========================================================
       ✅ GIAO DIỆN HIỂN THỊ
       ========================================================= */
    return (
        <div className="manager-container">
            <h1 className="manager-title">
                📋 <span className="text-gradient">Quản lý người dùng</span>
            </h1>

            {/* ✅ Hiển thị 3 thẻ tổng quan */}
            {summary && (
                <div className="summary-stats grid grid-cols-1 sm:grid-cols-3 gap-4 my-4">
                    <div className="summary-card bg-white/10 border border-white/20 rounded-2xl p-4 text-center shadow-md">
                        <p className="text-sm text-gray-300">Tổng số người dùng</p>
                        <p className="text-2xl font-semibold text-gradient">
                            {summary.totalUsers?.toLocaleString() ?? 0}
                        </p>
                    </div>
                    <div className="summary-card bg-green-500/10 border border-green-500/20 rounded-2xl p-4 text-center shadow-md">
                        <p className="text-sm text-gray-300">Đang hoạt động</p>
                        <p className="text-2xl font-semibold text-green-400">
                            {summary.activeCount?.toLocaleString() ?? 0}
                        </p>
                    </div>
                    <div className="summary-card bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-center shadow-md">
                        <p className="text-sm text-gray-300">Bị khóa</p>
                        <p className="text-2xl font-semibold text-red-400">
                            {summary.inactiveCount?.toLocaleString() ?? 0}
                        </p>
                    </div>
                </div>
            )}

            {successMsg && <div className="alert alert-success">{successMsg}</div>}
            {error && <div className="alert alert-error">{error}</div>}

            {/* Bộ lọc */}
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    setPage(1);
                }}
                className="filter-card"
            >
                <div className="filter-row">
                    <input
                        type="text"
                        placeholder="🔍 Tìm theo email hoặc tên..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="input"
                    />
                    <select value={role} onChange={(e) => setRole(e.target.value)} className="select">
                        <option value="">Tất cả vai trò</option>
                        <option value="Admin">Admin</option>
                        <option value="Staff">Staff</option>
                        <option value="User">User</option>
                    </select>
                    <select
                        value={isActive}
                        onChange={(e) => setIsActive(e.target.value)}
                        className="select"
                    >
                        <option value="">Trạng thái</option>
                        <option value="true">Đang hoạt động</option>
                        <option value="false">Bị khóa</option>
                    </select>
                    <select
                        value={isVerified}
                        onChange={(e) => setIsVerified(e.target.value)}
                        className="select"
                    >
                        <option value="">Xác minh</option>
                        <option value="true">Đã xác minh</option>
                        <option value="false">Chưa xác minh</option>
                    </select>

                    <button type="submit" className="btn btn-gradient">
                        Lọc
                    </button>
                    <button type="button" onClick={handleClear} className="btn btn-outline-gradient">
                        🧹 Xóa bộ lọc
                    </button>
                </div>
            </form>

            {/* Bảng người dùng */}
            {!loading && !error && (
                <div className="table-card">
                    <table className="table">
                        <thead className="thead">
                        <tr>
                            <th>Email</th>
                            <th>Họ và tên</th>
                            <th>Tenant</th>
                            <th>Role</th>
                            <th>Active</th>
                            <th>Verified</th>
                            <th>Balance</th>
                            <th>Ngày tạo</th>
                        </tr>
                        </thead>
                        <tbody>
                        {users.length === 0 ? (
                            <tr>
                                <td colSpan={8} style={{ textAlign: "center", color: "#999", padding: 24 }}>
                                    Không có người dùng nào.
                                </td>
                            </tr>
                        ) : (
                            users.map((u) => (
                                <tr key={u.id}>
                                    <td>{u.email}</td>
                                    <td>{u.fullName || "—"}</td>
                                    <td>{u.tenantName}</td>

                                    <td style={{ textAlign: "center" }}>
                                        <select
                                            value={u.roleName}
                                            onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                                            className="select-sm"
                                        >
                                            <option value="Admin">Admin</option>
                                            <option value="Staff">Staff</option>
                                            <option value="User">User</option>
                                        </select>
                                    </td>

                                    <td style={{ textAlign: "center" }}>
                                        <select
                                            value={String(u.isActive)}
                                            onChange={(e) => handleUpdateActive(u.id, e.target.value === "true")}
                                            className={`select-sm ${u.isActive ? "select-active" : "select-inactive"}`}
                                        >
                                            <option value="true">Hoạt động</option>
                                            <option value="false">Khóa</option>
                                        </select>
                                    </td>

                                    <td style={{ textAlign: "center" }}>
                                        <select
                                            value={String(u.isVerified)}
                                            onChange={(e) =>
                                                handleUpdateVerified(u.id, e.target.value === "true")
                                            }
                                            className={`select-sm ${
                                                u.isVerified ? "select-verified" : "select-unverified"
                                            }`}
                                        >
                                            <option value="true">Đã xác minh</option>
                                            <option value="false">Chưa xác minh</option>
                                        </select>
                                    </td>

                                    {/* ✅ CỘT BALANCE */}
                                    <td style={{ textAlign: "center" }}>
                                        <BalanceEditor id={u.id} value={u.balance} />
                                    </td>

                                    <td>{new Date(u.createdAt).toLocaleString("vi-VN")}</td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Loading */}
            {loading && (
                <p style={{ textAlign: "center", color: "#6b7280", padding: "40px 0" }}>
                    ⏳ Đang tải dữ liệu...
                </p>
            )}

            {/* Phân trang */}
            {!loading && totalPages > 1 && (
                <div className="pagination">
                    <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="pagination-btn"
                    >
                        ⬅️ Trước
                    </button>
                    <span className="pagination-text">
            Trang {page} / {totalPages}
          </span>
                    <button
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="pagination-btn"
                    >
                        Tiếp ➡️
                    </button>
                </div>
            )}
        </div>
    );
}
