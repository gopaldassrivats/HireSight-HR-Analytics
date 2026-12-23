import { useMemo, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import PageHeading from "../../components/common/PageHeading";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import { formatDate } from "../../utils/formatters";

const statuses = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

export default function Applications({ applications, onAdd, onDelete, onStatusChange }) {
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    const filtered = useMemo(() => applications.filter((item) => {
        const matchesSearch = [
            item.candidate_name,
            item.job_title,
            item.status
        ].join(" ").toLowerCase().includes(search.toLowerCase());

        const matchesStatus = filter === "All" || item.status === filter;

        return matchesSearch && matchesStatus;
    }), [applications, search, filter]);

    return (
        <>
            <PageHeading
                eyebrow="APPLICATION TRACKING"
                title="Applications"
                description="Track candidate progress through every hiring stage."
                action={<button className="button button-primary" onClick={onAdd}><Plus size={17} /> New application</button>}
            />

            <section className="surface directory-panel">
                <div className="directory-toolbar application-toolbar">
                    <div>
                        <h2>Application records <span className="count-pill">{applications.length}</span></h2>
                        <p>Review and update recruitment progress</p>
                    </div>
                    <div className="table-filters">
                        <label className="search-box">
                            <Search size={16} />
                            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search applications..." />
                        </label>
                        <select className="filter-select" value={filter} onChange={(event) => setFilter(event.target.value)}>
                            <option value="All">All statuses</option>
                            {statuses.map((status) => <option key={status}>{status}</option>)}
                        </select>
                    </div>
                </div>

                {filtered.length ? (
                    <div className="table-scroll">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Candidate</th>
                                    <th>Position</th>
                                    <th>Applied on</th>
                                    <th>Stage</th>
                                    <th>Update stage</th>
                                    <th className="align-right">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((item) => (
                                    <tr key={item.application_id}>
                                        <td>
                                            <div className="person-details">
                                                <strong>{item.candidate_name ||`${item.first_name || ""} ${item.last_name || ""}`.trim() ||"Unknown candidate"}</strong>
                                                <span>Application #{item.application_id}</span>
                                            </div>
                                        </td>
                                        <td>{item.job_title || "—"}</td>
                                        <td>{formatDate(item.application_date)}</td>
                                        <td><StatusBadge status={item.status} /></td>
                                        <td>
                                            <select
                                                className="status-select"
                                                value={item.status}
                                                onChange={(event) => onStatusChange(item.application_id, event.target.value)}
                                            >
                                                {statuses.map((status) => <option key={status}>{status}</option>)}
                                            </select>
                                        </td>
                                        <td>
                                            <div className="row-actions">
                                                <button className="icon-button danger-action" title="Delete application" onClick={() => onDelete(item)}><Trash2 size={16} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState title={search || filter !== "All" ? "No matching applications" : "No applications yet"} description="Create an application by assigning a candidate to a job opening." />
                )}
            </section>
        </>
    );
}
