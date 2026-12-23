import { useMemo, useState } from "react";
import { BriefcaseBusiness, MapPin, Pencil, Plus, Search, Trash2 } from "lucide-react";
import PageHeading from "../../components/common/PageHeading";
import EmptyState from "../../components/common/EmptyState";
import { formatCurrency } from "../../utils/formatters";

export default function Jobs({ jobs, onAdd, onEdit, onDelete }) {
    const [search, setSearch] = useState("");

    const filtered = useMemo(() => jobs.filter((job) => [
        job.job_title,
        job.department,
        job.location
    ].join(" ").toLowerCase().includes(search.toLowerCase())), [jobs, search]);

    return (
        <>
            <PageHeading
                eyebrow="HIRING MANAGEMENT"
                title="Job openings"
                description="Create and manage roles across your organization."
                action={<button className="button button-primary" onClick={onAdd}><Plus size={17} /> Create opening</button>}
            />

            <section className="surface directory-panel">
                <div className="directory-toolbar">
                    <div>
                        <h2>Published positions <span className="count-pill">{jobs.length}</span></h2>
                        <p>All roles currently registered in the workspace</p>
                    </div>
                    <label className="search-box">
                        <Search size={16} />
                        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search job openings..." />
                    </label>
                </div>

                {filtered.length ? (
                    <div className="table-scroll">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Position</th>
                                    <th>Department</th>
                                    <th>Location</th>
                                    <th>Annual salary</th>
                                    <th className="align-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((job) => (
                                    <tr key={job.job_id}>
                                        <td>
                                            <div className="job-cell">
                                                <div className="job-icon"><BriefcaseBusiness size={17} /></div>
                                                <div className="person-details">
                                                    <strong>{job.job_title}</strong>
                                                    <span>Job ID #{job.job_id}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td><span className="department-tag">{job.department || "General"}</span></td>
                                        <td><span className="location-cell"><MapPin size={14} /> {job.location || "Not specified"}</span></td>
                                        <td className="salary-cell">{formatCurrency(job.salary)}</td>
                                        <td>
                                            <div className="row-actions">
                                                <button className="icon-button" title="Edit opening" onClick={() => onEdit(job)}><Pencil size={16} /></button>
                                                <button className="icon-button danger-action" title="Delete opening" onClick={() => onDelete(job)}><Trash2 size={16} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState title={search ? "No matching openings" : "No job openings yet"} description={search ? "Try another job title, department or location." : "Create your first job opening to begin tracking recruitment."} />
                )}
            </section>
        </>
    );
}
