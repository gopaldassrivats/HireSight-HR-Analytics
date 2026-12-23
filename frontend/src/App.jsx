import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Menu, RefreshCw } from "lucide-react";
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Modal from "./components/common/Modal";
import Dashboard from "./features/dashboard/Dashboard";
import Candidates from "./features/candidates/Candidates";
import Jobs from "./features/jobs/Jobs";
import Applications from "./features/applications/Applications";
import { api, authStorage } from "./services/api";
import Login from "./features/auth/Login";

const statuses = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

const emptyCandidate = {
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    skills: "",
    experience_years: "0"
};

const emptyJob = {
    job_title: "",
    department: "",
    salary: "",
    location: ""
};

const emptyApplication = {
    candidate_id: "",
    job_id: "",
    application_date: new Date().toISOString().slice(0, 10),
    status: "Applied"
};

export default function App() {
    const [authChecking, setAuthChecking] = useState(true);
    const [recruiter, setRecruiter] = useState(null);
    const [loginLoading, setLoginLoading] = useState(false);
    const [loginError, setLoginError] = useState("");
    const [notifications, setNotifications] = useState([]);
    const [page, setPage] = useState("Dashboard");
    const [candidates, setCandidates] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [modal, setModal] = useState(null);
    const [form, setForm] = useState({});
    const [mobileOpen, setMobileOpen] = useState(false);

    const refresh = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const [candidateData, jobData, applicationData, notificationData] = await Promise.all([
                api.getCandidates(),
                api.getJobs(),
                api.getApplications(),
                api.getNotifications()
            ]);
            setCandidates(candidateData);
            setJobs(jobData);
            setApplications(applicationData);
            setNotifications(notificationData);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        async function restoreSession() {
            if (!authStorage.getToken()) {
                setAuthChecking(false);
                return;
            }
            try {
                const result = await api.getMe();
                setRecruiter(result.recruiter);
            } catch (requestError) {
                authStorage.clear();
            } finally {
                setAuthChecking(false);
            }
        }
        restoreSession();
    }, []);

    useEffect(() => {
        if (recruiter) refresh();
    }, [recruiter, refresh]);

    async function handleLogin(credentials) {
        setLoginLoading(true);
        setLoginError("");
        try {
            const result = await api.login(credentials);
            authStorage.setToken(result.token);
            setRecruiter(result.recruiter);
        } catch (requestError) {
            setLoginError(requestError.message);
        } finally {
            setLoginLoading(false);
        }
    }

    function handleLogout() {
        authStorage.clear();
        setRecruiter(null);
        setCandidates([]);
        setJobs([]);
        setApplications([]);
        setNotifications([]);
        setPage("Dashboard");
    }

    async function handleMarkRead(id) {
        try {
            await api.markNotificationRead(id);
            setNotifications((items) => items.map((item) => item.notification_id === id ? { ...item, is_read: 1 } : item));
        } catch (requestError) { setError(requestError.message); }
    }

    async function handleMarkAllRead() {
        try {
            await api.markAllNotificationsRead();
            setNotifications((items) => items.map((item) => ({ ...item, is_read: 1 })));
        } catch (requestError) { setError(requestError.message); }
    }

    useEffect(() => {
        if (!notice) return undefined;

        const timer = window.setTimeout(() => setNotice(""), 3500);
        return () => window.clearTimeout(timer);
    }, [notice]);

    function navigate(nextPage) {
        setPage(nextPage);
        setError("");
        setNotice("");
    }

    function openModal(type, record = null) {
        const defaults = type === "candidate"
            ? emptyCandidate
            : type === "job"
                ? emptyJob
                : emptyApplication;

        setForm(record ? { ...defaults, ...record } : { ...defaults });
        setModal({
            type,
            id: record
                ? record.candidate_id || record.job_id || record.application_id
                : null,
            editing: Boolean(record)
        });
        setError("");
    }

    async function handleSave(event) {
        event.preventDefault();
        setBusy(true);
        setError("");

        try {
            if (modal.type === "candidate") {
                const payload = {
                    ...form,
                    experience_years: Number(form.experience_years || 0)
                };

                if (modal.editing) {
                    await api.updateCandidate(modal.id, payload);
                } else {
                    await api.createCandidate(payload);
                }
            }

            if (modal.type === "job") {
                const payload = {
                    ...form,
                    salary: form.salary === "" ? null : Number(form.salary)
                };

                if (modal.editing) {
                    await api.updateJob(modal.id, payload);
                } else {
                    await api.createJob(payload);
                }
            }

            if (modal.type === "application") {
                const payload = {
                    ...form,
                    candidate_id: Number(form.candidate_id),
                    job_id: Number(form.job_id)
                };

                await api.createApplication(payload);
            }

            setModal(null);
            setNotice(modal.editing ? "Record updated successfully." : "Record created successfully.");
            await refresh();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    async function handleDelete(type, record) {
        const label = type === "candidate"
            ? `${record.first_name} ${record.last_name}`
            : type === "job"
                ? record.job_title
                : `application #${record.application_id}`;

        if (!window.confirm(`Delete ${label}? This action cannot be undone.`)) {
            return;
        }

        try {
            if (type === "candidate") await api.deleteCandidate(record.candidate_id);
            if (type === "job") await api.deleteJob(record.job_id);
            if (type === "application") await api.deleteApplication(record.application_id);

            setNotice("Record deleted successfully.");
            await refresh();
        } catch (requestError) {
            setError(requestError.message);
        }
    }

    async function handleStatusChange(id, status) {
        try {
            await api.updateApplication(id, { status });
            setNotice("Application stage updated.");
            await refresh();
        } catch (requestError) {
            setError(requestError.message);
        }
    }

    function updateField(event) {
        const { name, value } = event.target;
        setForm((current) => ({
            ...current,
            [name]: value
        }));
    }

    const pageContent = {
        Dashboard: (
            <Dashboard
                candidates={candidates}
                jobs={jobs}
                applications={applications}
                onNavigate={navigate}
            />
        ),
        Candidates: (
            <Candidates
                candidates={candidates}
                onAdd={() => openModal("candidate")}
                onEdit={(record) => openModal("candidate", record)}
                onDelete={(record) => handleDelete("candidate", record)}
            />
        ),
        "Job Openings": (
            <Jobs
                jobs={jobs}
                onAdd={() => openModal("job")}
                onEdit={(record) => openModal("job", record)}
                onDelete={(record) => handleDelete("job", record)}
            />
        ),
        Applications: (
            <Applications
                applications={applications}
                onAdd={() => openModal("application")}
                onDelete={(record) => handleDelete("application", record)}
                onStatusChange={handleStatusChange}
            />
        )
    };

    if (authChecking) {
        return <div className="auth-loading"><div className="auth-loading-mark">H</div><strong>Loading HireSight</strong><span>Verifying your session...</span></div>;
    }

    if (!recruiter) {
        return <Login onLogin={handleLogin} error={loginError} loading={loginLoading} />;
    }

    return (
        <div className="app-shell">
            <Sidebar
                page={page}
                onNavigate={navigate}
                mobileOpen={mobileOpen}
                onClose={() => setMobileOpen(false)}
            />

            <div className="main-area">
                <Header page={page} onMenuClick={() => setMobileOpen(true)} recruiter={recruiter} onLogout={handleLogout} notifications={notifications} onMarkRead={handleMarkRead} onMarkAllRead={handleMarkAllRead} />

                <main className="main-content">
                    {error && (
                        <div className="alert alert-error">
                            <AlertCircle size={17} />
                            <span>{error}</span>
                            <button onClick={() => setError("")}>Dismiss</button>
                        </div>
                    )}

                    {notice && (
                        <div className="alert alert-success">
                            <CheckCircle2 size={17} />
                            <span>{notice}</span>
                        </div>
                    )}

                    {loading ? (
                        <div className="loading-state">
                            <RefreshCw size={22} className="spin" />
                            <strong>Loading recruitment workspace</strong>
                            <span>Connecting to your HR database...</span>
                        </div>
                    ) : (
                        pageContent[page]
                    )}
                </main>

                <footer className="app-footer">
                    <span>© {new Date().getFullYear()} HireSight</span>
                    <span>HR Analytics & Recruitment Management</span>
                </footer>
            </div>

            {modal && (
                <Modal
                    title={`${modal.editing ? "Edit" : "Add"} ${modal.type === "candidate" ? "candidate" : modal.type === "job" ? "job opening" : "application"}`}
                    onClose={() => setModal(null)}
                    onSubmit={handleSave}
                    busy={busy}
                    submitLabel={modal.editing ? "Save changes" : "Create record"}
                >
                    {error && <div className="form-error">{error}</div>}

                    {modal.type === "candidate" && (
                        <div className="form-grid">
                            <FormField label="First name" name="first_name" value={form.first_name} onChange={updateField} required />
                            <FormField label="Last name" name="last_name" value={form.last_name} onChange={updateField} required />
                            <FormField label="Email address" name="email" type="email" value={form.email} onChange={updateField} required />
                            <FormField label="Phone number" name="phone" value={form.phone} onChange={updateField} />
                            <FormField label="Skills" name="skills" value={form.skills} onChange={updateField} placeholder="Python, SQL, React" />
                            <FormField label="Experience (years)" name="experience_years" type="number" min="0" step="0.1" value={form.experience_years} onChange={updateField} />
                        </div>
                    )}

                    {modal.type === "job" && (
                        <div className="form-grid">
                            <FormField label="Job title" name="job_title" value={form.job_title} onChange={updateField} required />
                            <FormField label="Department" name="department" value={form.department} onChange={updateField} />
                            <FormField label="Annual salary (INR)" name="salary" type="number" min="0" value={form.salary} onChange={updateField} />
                            <FormField label="Location" name="location" value={form.location} onChange={updateField} placeholder="Hyderabad" />
                        </div>
                    )}

                    {modal.type === "application" && (
                        <div className="form-grid">
                            <label className="form-field">
                                <span>Candidate <i>*</i></span>
                                <select name="candidate_id" value={form.candidate_id} onChange={updateField} required>
                                    <option value="">Select a candidate</option>
                                    {candidates.map((candidate) => (
                                        <option key={candidate.candidate_id} value={candidate.candidate_id}>
                                            {candidate.first_name} {candidate.last_name}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="form-field">
                                <span>Job opening <i>*</i></span>
                                <select name="job_id" value={form.job_id} onChange={updateField} required>
                                    <option value="">Select a job</option>
                                    {jobs.map((job) => (
                                        <option key={job.job_id} value={job.job_id}>{job.job_title}</option>
                                    ))}
                                </select>
                            </label>

                            <FormField label="Application date" name="application_date" type="date" value={form.application_date} onChange={updateField} />
                            <label className="form-field">
                                <span>Initial stage</span>
                                <select name="status" value={form.status} onChange={updateField}>
                                    {statuses.map((status) => <option key={status}>{status}</option>)}
                                </select>
                            </label>
                        </div>
                    )}
                </Modal>
            )}
        </div>
    );
}

function FormField({ label, name, value, onChange, type = "text", required = false, ...props }) {
    return (
        <label className="form-field">
            <span>{label} {required && <i>*</i>}</span>
            <input
                name={name}
                type={type}
                value={value ?? ""}
                onChange={onChange}
                required={required}
                {...props}
            />
        </label>
    );
}
