import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { apiRequest } from "../api/client";

// ✅ Toàn bộ CSS được đặt trong một thẻ <style> bên trong component
const ComponentStyles = () => (
    <style>{`
        /* ---- General Layout ---- */
        .api-key-container {
            display: flex;
            justify-content: center;
            align-items: flex-start;
            min-height: 100vh;
            background-color: #f0f2f5;
            padding: 40px 20px;
            box-sizing: border-box;
        }

        .api-key-card {
            width: 100%;
            max-width: 1000px;
            background: #fff;
            padding: 24px 32px;
            border-radius: 12px;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
            text-align: center;
        }

        .api-key-card h2 {
            margin-top: 0;
            margin-bottom: 24px;
            font-size: 24px;
            color: #333;
        }

        /* ---- Table Styles ---- */
        .table-wrapper {
            overflow-x: auto;
        }

        .api-key-table {
            width: 100%;
            border-collapse: collapse;
            text-align: left;
            font-size: 14px;
        }

        .api-key-table th,
        .api-key-table td {
            padding: 12px 16px;
            border-bottom: 1px solid #e8e8e8;
            vertical-align: middle;
        }

        .api-key-table th {
            background: #fafafa;
            font-weight: 600;
            color: #555;
        }

        .api-key-table tbody tr:hover {
            background-color: #f9f9f9;
        }

        .monospace {
            font-family: 'Courier New', Courier, monospace;
            word-break: break-all;
        }

        /* ---- Form Styles ---- */
        .edit-form-card {
            max-width: 600px;
            text-align: left;
        }

        .form-group {
            margin-bottom: 20px;
        }

        .form-group label {
            display: block;
            font-weight: 500;
            margin-bottom: 8px;
            color: #444;
        }

        .form-group input {
            width: 100%;
            padding: 12px;
            border: 1px solid #ccc;
            border-radius: 8px;
            font-size: 14px;
            box-sizing: border-box;
            transition: border-color 0.2s;
        }

        .form-group input:focus {
            outline: none;
            border-color: #007bff;
            box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.2);
        }

        /* ---- Button Styles ---- */
        .button-group {
            display: flex;
            gap: 16px;
            margin-top: 24px;
        }

        .btn {
            flex: 1;
            padding: 12px 20px;
            border-radius: 8px;
            border: none;
            font-weight: bold;
            font-size: 15px;
            cursor: pointer;
            transition: all 0.2s ease-in-out;
        }

        .btn-primary {
            background-color: #007bff;
            color: white;
        }
        .btn-primary:hover { background-color: #0056b3; }
        .btn-primary:disabled { background-color: #a0c7ff; cursor: not-allowed; }

        .btn-secondary {
            background-color: #f0f0f0;
            color: #333;
            border: 1px solid #ddd;
        }
        .btn-secondary:hover { background-color: #e0e0e0; }

        .btn-edit {
            background: #1677ff;
            color: #fff;
            padding: 6px 14px;
            font-size: 13px;
            border-radius: 8px;
            border: none;
            cursor: pointer;
            transition: all 0.2s ease-in-out;
        }
        .btn-edit:hover { background: #0056b3; }

        /* ---- Message Styles ---- */
        .message {
            margin-top: 20px;
            padding: 12px;
            border-radius: 8px;
            font-weight: 500;
            text-align: center;
        }
        .success {
            background-color: #e6f7d9;
            color: #389e0d;
            border: 1px solid #b7eb8f;
        }
        .error {
            background-color: #fff1f0;
            color: #d93026;
            border: 1px solid #ffa39e;
        }
    `}</style>
);

interface ApiKey {
    id: number;
    apiKey: string;
    credits: number;
    updatedAt: string;
    updatedBy: string;
}

export default function ApiKeyUpdate() {
    const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
    const [selectedKey, setSelectedKey] = useState<ApiKey | null>(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadApiKeys();
    }, []);

    async function loadApiKeys() {
        try {
            setLoading(true);
            const res = await apiRequest<ApiKey[]>("/api/admin/apikeys", {
                method: "GET",
                headers: { Authorization: `Bearer ${Cookies.get("AuthToken")}` },
            });
            setApiKeys(res);
            setMessage("");
        } catch (err: any) {
            setMessage("❌ Không thể tải danh sách API Keys: " + err.message);
        } finally {
            setLoading(false);
        }
    }

    function handleSelect(key: ApiKey) {
        setSelectedKey({ ...key });
        setMessage("");
    }

    async function handleUpdate(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedKey) return;

        try {
            setLoading(true);
            await apiRequest(`/api/admin/apikeys/${selectedKey.id}`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${Cookies.get("AuthToken")}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    apiKey: selectedKey.apiKey,
                    credits: selectedKey.credits,
                    updatedBy: Cookies.get("UserName") ?? "unknown",
                }),
            });
            setMessage("✅ Cập nhật thành công!");
            await loadApiKeys();
            setSelectedKey(null);
        } catch (err: any) {
            setMessage("❌ Lỗi khi cập nhật: " + err.message);
        } finally {
            setLoading(false);
        }
    }

    const messageClass = message
        ? `message ${message.startsWith("✅") ? "success" : "error"}`
        : "message";

    if (selectedKey) {
        return (
            <>
                <ComponentStyles />
                <div className="api-key-container">
                    <div className="api-key-card edit-form-card">
                        <h2>✏️ Chỉnh sửa API Key #{selectedKey.id}</h2>
                        <form onSubmit={handleUpdate}>
                            <div className="form-group">
                                <label htmlFor="apiKeyInput">API Key</label>
                                <input
                                    id="apiKeyInput"
                                    value={selectedKey.apiKey}
                                    onChange={(e) => setSelectedKey({ ...selectedKey, apiKey: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="creditsInput">Credits</label>
                                <input
                                    id="creditsInput"
                                    type="number"
                                    value={selectedKey.credits}
                                    onChange={(e) => setSelectedKey({ ...selectedKey, credits: Number(e.target.value) })}
                                />
                            </div>
                            <div className="button-group">
                                <button type="submit" className="btn btn-primary" disabled={loading}>
                                    {loading ? "Đang lưu..." : "💾 Lưu thay đổi"}
                                </button>
                                <button type="button" className="btn btn-secondary" onClick={() => setSelectedKey(null)}>
                                    ↩ Quay lại
                                </button>
                            </div>
                        </form>
                        {message && <p className={messageClass}>{message}</p>}
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <ComponentStyles />
            <div className="api-key-container">
                <div className="api-key-card">
                    <h2>🔑 Danh sách API Keys</h2>
                    {message && <p className={messageClass}>{message}</p>}

                    {loading ? (
                        <p>Đang tải...</p>
                    ) : (
                        <div className="table-wrapper">
                            <table className="api-key-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>API Key</th>
                                        <th>Credits</th>
                                        <th>Updated By</th>
                                        <th>Updated At</th>
                                        <th>Hành động</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {apiKeys.map((key) => (
                                        <tr key={key.id}>
                                            <td>{key.id}</td>
                                            <td className="monospace">{key.apiKey}</td>
                                            <td>{key.credits}</td>
                                            <td>{key.updatedBy}</td>
                                            <td>{new Date(key.updatedAt).toLocaleString("vi-VN")}</td>
                                            <td>
                                                <button className="btn-edit" onClick={() => handleSelect(key)}>
                                                    Sửa
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}