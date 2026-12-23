import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import PageHeading from "../../components/common/PageHeading";
import EmptyState from "../../components/common/EmptyState";
import { initials } from "../../utils/formatters";

export default function Candidates({ candidates, onAdd, onEdit, onDelete }) {
    const [search, setSearch] = useState("");

    const filtered = useMemo(() => candidates.filter((candidate) => {
        const text = [
            candidate.first_name,
            candidate.last_name,
            candidate.email,
            candidate.phone,
            candidate.skills
        ].join(" ").toLowerCase();

        return text.includes(search.toLowerCase());
    }), [candidates, search]);

    return (
        <>
            <PageHeading
                eyebrow="TALENT DIRECTORY"
                title="Candidates"
                description="Manage candidate profiles, skills and experience."
                action={<button className="button button-primary" onClick={onAdd}><Plus size={17} /> Add candidate</button>}
            />

            <section className="surface directory-panel">
                <div className="directory-toolbar">
                    <div>
                        <h2>All candidates <span className="count-pill">{candidates.length}</span></h2>
                        <p>A central view of your candidate database</p>
                    </div>
                    <label className="search-box">
                        <Search size={16} />
                        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search candidates..." />
                    </label>
                </div>

                {filtered.length ? (
                    <div className="table-scroll">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Candidate</th>
                                    <th>Contact</th>
                                    <th>Skills</th>
                                    <th>Experience</th>
                                    <th className="align-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((candidate) => (
                                    <tr key={candidate.candidate_id}>
                                        <td>
                                            <div className="person-cell">
                                                <div className="person-avatar">{initials(`${candidate.first_name} ${candidate.last_name}`)}</div>
                                                <div className="person-details">
                                                    <strong>{candidate.first_name} {candidate.last_name}</strong>
                                                    <span>Candidate #{candidate.candidate_id}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="contact-details">
                                                <strong>{candidate.email}</strong>
                                                <span>{candidate.phone || "No phone added"}</span>
                                            </div>
                                        </td>
                                        <td><span className="skills-text">{candidate.skills || "Not specified"}</span></td>
                                        <td>{Number(candidate.experience_years || 0)} years</td>
                                        <td>
                                            <div className="row-actions">
                                                <button className="icon-button" title="Edit candidate" onClick={() => onEdit(candidate)}><Pencil size={16} /></button>
                                                <button className="icon-button danger-action" title="Delete candidate" onClick={() => onDelete(candidate)}><Trash2 size={16} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState title={search ? "No matching candidates" : "No candidates yet"} description={search ? "Try a different name, email or skill." : "Add your first candidate to start building the talent directory."} />
                )}
            </section>
        </>
    );
}
