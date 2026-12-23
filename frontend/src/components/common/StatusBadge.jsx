const statusClass = {
    Applied: "badge-blue",
    Shortlisted: "badge-violet",
    Interview: "badge-amber",
    Selected: "badge-green",
    Rejected: "badge-red"
};

export default function StatusBadge({ status }) {
    return (
        <span className={`status-badge ${statusClass[status] || "badge-neutral"}`}>
            <span />
            {status || "Unknown"}
        </span>
    );
}
