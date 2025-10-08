import { useAuth } from "../../../../contexts/AuthContext";
import { usePayment } from "../../../../contexts/PaymentContext";

/* =========================================================
   ✅ Định nghĩa type rõ ràng cho từng gói dịch vụ
   ========================================================= */
type PricingPlan = {
    id: number;
    name: string;
    description: string;
    price: string;
    period: string;
    subPrice?: string; // ✅ thêm thuộc tính tùy chọn
    buttonText: string;
    variant: "default" | "outline";
    features: string[];
};

/* =========================================================
   ✅ Danh sách các gói dịch vụ StyleGenie
   ========================================================= */
const pricingPlans: PricingPlan[] = [
    {
        id: 1,
        name: "Basic",
        description: "Dành cho người mới bắt đầu",
        price: "0đ",
        period: "/Tháng",
        subPrice: "Hoàn toàn miễn phí", // ✅ subPrice có thể có hoặc bỏ
        buttonText: "Dùng miễn phí",
        variant: "outline",
        features: [
            "Cơ bản (nhận diện sơ bộ)",
            "Tối đa 3 items/ngày",
            "Lưu tối đa 3 outfit",
            "Thử đồ ảo cơ bản",
            "Color analysis đơn giản",
            "Watemark khi chia sẻ",
            "Có quảng cáo",
        ],
    },
    {
        id: 2,
        name: "Advance",
        description: "Dành cho người phổ thông thích cá nhân hóa",
        price: "119.000đ",
        subPrice: "Chỉ ~3.967đ/ngày", // ✅ thêm subPrice
        period: "/Tháng",
        buttonText: "Nâng cấp ngay",
        variant: "default",
        features: [
            "Tối đa 15 items/ngày",
            "Truy cập toàn bộ kho đồ (1000+ items)",
            "Cá nhân hóa theo dáng người, màu da & phong cách",
            "Lưu trữ đến 25 outfit trong tủ đồ cá nhân",
            "Phân tích màu sắc chuyên nghiệp",
            "Tải ảnh HD, không watermark",
            "Trải nghiệm không quảng cáo",
            "AI Styling được cá nhân hóa",
            "Tham gia cộng đồng VIP độc quyền",
            "Hỗ trợ ưu tiên 24/7",
        ],
    },
    {
        id: 3,
        name: "Premium",
        description: "Dành cho fashionista, stylist, influencer, ...",
        price: "349.000đ",
        subPrice: "Tiết kiệm 20% khi thanh toán theo năm", // ✅ thêm subPrice
        period: "/Tháng",
        buttonText: "Nâng cấp ngay",
        variant: "default",
        features: [
            "Kho đồ mở rộng, cập nhật trend hàng tuần",
            "Ưu tiên outfit theo mùa & sự kiện",
            "Phân tích nâng cao, gợi ý thông minh theo hành vi & sở thích",
            "Tối đa 50 items/ngày",
            "Lưu outfit không giới hạn",
            "Phân loại outfit theo chủ đề & bộ sưu tập",
            "Hỗ trợ AI cá nhân hóa chuyên sâu",
            "Tham gia workshop độc quyền",
        ],
    },
];

/* =========================================================
   ✅ Component chính
   ========================================================= */
export const ProductShowcaseSection = () => {
    const { user } = useAuth();
    const { createPayment, isProcessing } = usePayment();

    const handlePayment = async (planId: number) => {
        if (!user) {
            alert("⚠️ Vui lòng đăng nhập trước khi nâng cấp gói!");
            return;
        }

        if (planId === 1) {
            alert("🎉 Bạn đã kích hoạt gói Basic miễn phí!");
            return;
        }

        await createPayment({
            userId: user.id,
            planId,
            cancelUrl: "https://stylegenie.com.vn/payment/cancel",
            returnUrl: "https://stylegenie.com.vn/payment/success",
        });
    };

    /* =========================================================
       ✅ JSX chính (render từng gói dịch vụ)
       ========================================================= */
    return (
        <section className="pricing">
            <header className="pricing-header">
                <h3 className="subtitle-gradient">Bảng giá</h3>
                <h2 className="pricing-title">Các gói dịch vụ nâng cấp</h2>
            </header>

            <div className="pricing-grid">
                {pricingPlans.map((plan) => (
                    <div key={plan.id} className="pricing-card">
                        <h3 className="plan-name subtitle-gradient-lg">{plan.name}</h3>
                        <p className="plan-desc">{plan.description}</p>

                        <div className="plan-price-row">
              <span className="plan-price subtitle-gradient-lg">
                {plan.price}
              </span>
                            <span className="plan-period subtitle-gradient">
                {plan.period}
              </span>
                        </div>

                        {/* ✅ subPrice chỉ render nếu có */}
                        {plan.subPrice && (
                            <p className="plan-subprice text-sm text-muted-foreground">
                                {plan.subPrice}
                            </p>
                        )}

                        <button
                            disabled={isProcessing}
                            onClick={() => handlePayment(plan.id)}
                            className={
                                plan.variant === "outline"
                                    ? "btn btn-outline-gradient w-full"
                                    : "btn btn-gradient w-full"
                            }
                        >
                            {isProcessing ? "Đang xử lý..." : plan.buttonText}
                        </button>

                        <div className="plan-features mt-4 space-y-2">
                            {plan.features.map((feature, index) => (
                                <div key={index} className="feature-line flex items-start gap-2">
                                    <span className="check text-pink-500">✓</span>
                                    <span className="feature-text">{feature}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default ProductShowcaseSection;
