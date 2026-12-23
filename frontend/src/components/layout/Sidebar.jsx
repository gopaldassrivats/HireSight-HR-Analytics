import {
    Activity,
    BriefcaseBusiness,
    ChartNoAxesCombined,
    LayoutDashboard,
    Users,
    UserRoundCheck,
    X
} from "lucide-react";

const navigation = [
    { label: "Overview", value: "Dashboard", icon: LayoutDashboard },
    { label: "Candidates", value: "Candidates", icon: Users },
    { label: "Job openings", value: "Job Openings", icon: BriefcaseBusiness },
    { label: "Applications", value: "Applications", icon: UserRoundCheck }
];

export default function Sidebar({ page, onNavigate, mobileOpen, onClose }) {
    return (
        <>
            {mobileOpen && (
                <button
                    className="sidebar-backdrop"
                    aria-label="Close navigation"
                    onClick={onClose}
                />
            )}

            <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
                <div className="brand">
                    <div className="brand-mark">H</div>
                    <div>
                        <div className="brand-name">HireSight</div>
                        <div className="brand-caption">PEOPLE ANALYTICS</div>
                    </div>
                    <button className="icon-button sidebar-close" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>

                <div className="nav-label">WORKSPACE</div>
                <nav className="nav-list">
                    {navigation.map(({ label, value, icon: Icon }) => (
                        <button
                            key={value}
                            className={`nav-item ${page === value ? "nav-item-active" : ""}`}
                            onClick={() => {
                                onNavigate(value);
                                onClose();
                            }}
                        >
                            <Icon size={18} strokeWidth={1.8} />
                            <span>{label}</span>
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-status">
                        <span className="status-dot" />
                        API workspace
                        <span className="status-live">LIVE</span>
                    </div>
                    <div className="profile">
                        <div className="profile-avatar">RT</div>
                        <div className="profile-copy">
                            <strong>Recruitment Team</strong>
                            <span>Administrator</span>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}
