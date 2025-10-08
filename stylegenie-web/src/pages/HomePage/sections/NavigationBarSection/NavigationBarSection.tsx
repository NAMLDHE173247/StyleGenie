import { Link, useNavigate } from "react-router-dom";
import styles from "./NavigationBarSection.module.css";
import Button from "../../components/Button";
import { useAuth } from "../../../../contexts/AuthContext";
import Cookies from "js-cookie";

// ===================== COMPONENT CHÍNH =====================
export const NavigationBarSection = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // ======== Xử lý logout ========
    const handleLogout = () => {
        logout();
        Cookies.remove("AuthToken");
        navigate("/");
    };

    // ======== RENDER NAVBAR RIÊNG CHO TỪNG VAI TRÒ ========
    const renderPublicMenu = () => (
        <>
            <div className={styles.links}>

            </div>

            <div className={styles.actions}>
                <Link to="/login"><Button variant="outline-gradient">Đăng nhập</Button></Link>
                <Link to="/register"><Button>Dùng thử miễn phí</Button></Link>
            </div>
        </>
    );

    const renderUserMenu = () => (
        <>
            <div className={styles.links}>
                <Link to="/" className={styles.link}>Trang chủ</Link>
                <Link to="/tryOn" className={styles.link}>Thử đồ ảo</Link>
                <Link to="/skin" className={styles.link}>Phân tích cá nhân hóa</Link>
                <Link to="/user-home" className={styles.link}>Tủ đồ</Link>
                <Link to="/affiliate" className={styles.link}>Góp VIP</Link>
            </div>

            <div className={styles.actions}>
                <Button onClick={handleLogout}>Đăng xuất</Button>
            </div>
        </>
    );

    const renderStaffMenu = () => (
        <>
            <div className={styles.links}>
                <Link to="/" className={styles.link}>Trang chủ</Link>
                <Link to="/manager-products" className={styles.link}>Quản lý sản phẩm</Link>
            </div>

            <div className={styles.actions}>
                <Button onClick={handleLogout}>Đăng xuất</Button>
            </div>
        </>
    );

    const renderAdminMenu = () => (
        <>
            <div className={styles.links}>
                <Link to="/manager-account" className={styles.link}>Quản lý tài khoản</Link>
                <Link to="/manager-products" className={styles.link}>Quản lý sản phẩm</Link>
                <Link to="/manager-products/add" className={styles.link}>Thêm sản phẩm</Link>
                <Link to="/admin/apikey" className={styles.link}>Cập nhật API Key</Link>
            </div>

            <div className={styles.actions}>
                <Button onClick={handleLogout}>Đăng xuất</Button>
            </div>
        </>
    );

    // ======== CHỌN MENU TƯƠNG ỨNG THEO ROLE ========
    const renderMenuByRole = () => {
        if (!user) return renderPublicMenu();   // chưa login
        switch (user.roleId) {
            case 1: return renderAdminMenu();
            case 2: return renderStaffMenu();
            default: return renderUserMenu();   // roleId khác = user
        }
    };

    // ======== JSX CHÍNH ========
    return (
        <header className={styles.wrapper}>
            <nav className={styles.nav}>
                {/* Logo */}
                <div className={styles.brand}>
                    <img
                        className={styles.brandLogo}
                        alt="StyleGenie Logo"
                        src="https://c.animaapp.com/mg6w6o8vAvJ0o7/img/group-1-1.png"
                    />
                    <div className={styles.brandName}>StyleGenie</div>
                </div>

                {/* Render menu động */}
                {renderMenuByRole()}
            </nav>
        </header>
    );
};

export default NavigationBarSection;
