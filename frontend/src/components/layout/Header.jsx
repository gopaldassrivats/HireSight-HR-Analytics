import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, LogOut, Menu, Search } from "lucide-react";

function timeAgo(value) {
    const date = new Date(value);
    const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
    if (seconds < 60) return "Just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return date.toLocaleDateString();
}

export default function Header({ page, onMenuClick, recruiter, onLogout, notifications = [], onMarkRead, onMarkAllRead }) {
    const [open, setOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const panelRef = useRef(null);
    const unread = notifications.filter((item) => !Number(item.is_read)).length;

    useEffect(() => {
        function close(event) {
            if (panelRef.current && !panelRef.current.contains(event.target)) {
                setOpen(false);
                setProfileOpen(false);
            }
        }
        document.addEventListener("mousedown", close);
        return () => document.removeEventListener("mousedown", close);
    }, []);

    const initials = (recruiter?.name || "Recruiter").split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
    return (
        <header className="topbar">
            <div className="topbar-left"><button className="icon-button mobile-menu" onClick={onMenuClick}><Menu size={20} /></button><div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-separator">/</span><strong>{page === "Dashboard" ? "Overview" : page}</strong></div></div>
            <div className="topbar-actions">
                <div className="topbar-search-hint"><Search size={15} /><span>Recruitment workspace</span></div>
                <div className="header-popover-wrap" ref={panelRef}>
                    <button className={`icon-button notification-button ${open ? "is-active" : ""}`} aria-label="Notifications" onClick={() => { setOpen((value) => !value); setProfileOpen(false); }}><Bell size={18} />{unread > 0 && <span className="notification-count">{unread > 9 ? "9+" : unread}</span>}</button>
                    {open && <div className="notification-popover"><div className="popover-heading"><div><strong>Notifications</strong><span>{unread ? `${unread} unread` : "You're all caught up"}</span></div><button onClick={onMarkAllRead} disabled={!unread}><CheckCheck size={15} /> Mark all read</button></div><div className="notification-list">{notifications.length ? notifications.map((item) => <button key={item.notification_id} className={`notification-item ${Number(item.is_read) ? "read" : "unread"}`} onClick={() => !Number(item.is_read) && onMarkRead(item.notification_id)}><span className="notification-dot" /><span className="notification-copy"><strong>{item.title}</strong><span>{item.message}</span><small>{timeAgo(item.created_at)}</small></span></button>) : <div className="notification-empty"><Bell size={22} /><strong>No notifications yet</strong><span>New application activity will appear here.</span></div>}</div></div>}
                    <button className="topbar-avatar" onClick={() => { setProfileOpen((value) => !value); setOpen(false); }} aria-label="Open recruiter profile">{initials || "R"}</button>
                    {profileOpen && <div className="profile-popover"><div className="profile-popover-person"><strong>{recruiter?.name}</strong><span>{recruiter?.email}</span></div><button onClick={onLogout}><LogOut size={16} /> Sign out</button></div>}
                </div>
            </div>
        </header>
    );
}
