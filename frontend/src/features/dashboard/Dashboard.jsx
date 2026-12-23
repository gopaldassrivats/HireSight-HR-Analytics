
import {
    Activity,
    BriefcaseBusiness,
    CheckCircle2,
    Users,
    UserRoundCheck,
    TrendingUp
} from "lucide-react";

import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
    Line,
    LineChart
} from "recharts";

import PageHeading from "../../components/common/PageHeading";
import StatCard from "../../components/common/StatCard";
import StatusBadge from "../../components/common/StatusBadge";
import { formatDate } from "../../utils/formatters";

const COLORS = ["#4778e8", "#8b75df", "#e8a64a", "#2eaa83", "#d66c75"];

export default function Dashboard({ candidates, jobs, applications, onNavigate }) {
    const statuses = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

    const statusCounts = statuses.map(status => ({
        name: status,
        value: applications.filter(item => item.status === status).length
    }));

    const selectedCount = statusCounts.find(item => item.name === "Selected")?.value || 0;
    const shortlistedCount = statusCounts.find(item => item.name === "Shortlisted")?.value || 0;
    const interviewCount = statusCounts.find(item => item.name === "Interview")?.value || 0;

    const selectionRate = applications.length
        ? ((selectedCount / applications.length) * 100).toFixed(1)
        : "0.0";

    const departmentMap = jobs.reduce((result, job) => {
        const department = job.department || "Other";
        result[department] = (result[department] || 0) + 1;
        return result;
    }, {});

    const departmentData = Object.entries(departmentMap).map(([name, openings]) => ({
        name,
        openings
    }));

    const roleMap = applications.reduce((result, item) => {
        const role = item.job_title || "Unknown role";
        result[role] = (result[role] || 0) + 1;
        return result;
    }, {});

    const roleData = Object.entries(roleMap)
        .map(([name, total]) => ({ name, total }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 5);

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    const now = new Date();

    const trendData = Array.from({ length: 6 }, (_, index) => {
        const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);

        const total = applications.filter(item => {
            const applied = new Date(item.application_date);
            return applied.getFullYear() === date.getFullYear() &&
                applied.getMonth() === date.getMonth();
        }).length;

        return {
            month: monthNames[date.getMonth()],
            applications: total
        };
    });

    const recent = [...applications]
        .sort((a, b) => new Date(b.application_date) - new Date(a.application_date))
        .slice(0, 5);

    return (
        <>
            <PageHeading
                eyebrow="RECRUITMENT OVERVIEW"
                title="Good day, Recruitment Team"
                description="Here is what is happening across your hiring pipeline."
                action={
                    <button className="button button-secondary"
                        onClick={() => onNavigate("Applications")}>
                        View applications
                    </button>
                }
            />

            <section className="stats-grid">
                <StatCard label="Total candidates" value={candidates.length}
                    note="Registered candidates" icon={Users} tone="blue" />

                <StatCard label="Open positions" value={jobs.length}
                    note="Currently listed roles" icon={BriefcaseBusiness} tone="violet" />

                <StatCard label="Total applications" value={applications.length}
                    note="Applications received" icon={UserRoundCheck} tone="amber" />

                <StatCard label="Selected candidates" value={selectedCount}
                    note="Successfully selected" icon={CheckCircle2} tone="green" />
            </section>

            <section className="dashboard-grid">
                <article className="surface chart-panel">
                    <div className="panel-heading">
                        <div>
                            <h2>Application pipeline</h2>
                            <p>Distribution by recruitment stage</p>
                        </div>
                        <span className="panel-icon"><Activity size={17} /></span>
                    </div>

                    {applications.length ? (
                        <div className="chart-wrap">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={statusCounts.filter(item => item.value > 0)}
                                        dataKey="value"
                                        nameKey="name"
                                        innerRadius={65}
                                        outerRadius={95}
                                        paddingAngle={4}
                                    >
                                        {statusCounts.filter(item => item.value > 0).map(item => (
                                            <Cell key={item.name}
                                                fill={COLORS[statuses.indexOf(item.name)]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>

                            <div className="chart-legend">
                                {statusCounts.map((item, index) => (
                                    <div className="legend-item" key={item.name}>
                                        <span style={{ background: COLORS[index] }} />
                                        <span>{item.name}</span>
                                        <strong>{item.value}</strong>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="chart-empty">Application data will appear here once records are added.</div>
                    )}
                </article>

                <article className="surface chart-panel">
                    <div className="panel-heading">
                        <div>
                            <h2>Openings by department</h2>
                            <p>Distribution of listed positions</p>
                        </div>
                        <span className="panel-icon"><BriefcaseBusiness size={17} /></span>
                    </div>

                    {departmentData.length ? (
                        <div className="bar-chart-wrap">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={departmentData}
                                    margin={{ top: 12, right: 10, left: -18, bottom: 4 }}>
                                    <CartesianGrid strokeDasharray="3 3"
                                        vertical={false} stroke="#edf1f6" />
                                    <XAxis dataKey="name"
                                        tick={{ fill: "#8290a5", fontSize: 11 }}
                                        axisLine={false} tickLine={false} />
                                    <YAxis allowDecimals={false}
                                        tick={{ fill: "#8290a5", fontSize: 11 }}
                                        axisLine={false} tickLine={false} />
                                    <Tooltip />
                                    <Bar dataKey="openings" fill="#557be5"
                                        radius={[6, 6, 0, 0]} barSize={38} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="chart-empty">Add job openings to view department analytics.</div>
                    )}
                </article>
            </section>

            <section className="dashboard-grid">
                <article className="surface chart-panel">
                    <div className="panel-heading">
                        <div>
                            <h2>Monthly application trends</h2>
                            <p>Applications received over the last six months</p>
                        </div>
                        <span className="panel-icon"><TrendingUp size={17} /></span>
                    </div>

                    <div className="bar-chart-wrap">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trendData}
                                margin={{ top: 12, right: 15, left: -18, bottom: 4 }}>
                                <CartesianGrid strokeDasharray="3 3"
                                    vertical={false} stroke="#edf1f6" />
                                <XAxis dataKey="month"
                                    tick={{ fill: "#8290a5", fontSize: 11 }}
                                    axisLine={false} tickLine={false} />
                                <YAxis allowDecimals={false}
                                    tick={{ fill: "#8290a5", fontSize: 11 }}
                                    axisLine={false} tickLine={false} />
                                <Tooltip />
                                <Line type="monotone" dataKey="applications"
                                    stroke="#557be5" strokeWidth={3}
                                    dot={{ r: 4 }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </article>

                <article className="surface chart-panel">
                    <div className="panel-heading">
                        <div>
                            <h2>Most applied job roles</h2>
                            <p>Top five positions by application volume</p>
                        </div>
                        <span className="panel-icon"><Users size={17} /></span>
                    </div>

                    {roleData.length ? (
                        <div className="bar-chart-wrap">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={roleData}
                                    layout="vertical"
                                    margin={{ top: 8, right: 15, left: 10, bottom: 4 }}>
                                    <CartesianGrid strokeDasharray="3 3"
                                        horizontal={false} stroke="#edf1f6" />
                                    <XAxis type="number" allowDecimals={false}
                                        axisLine={false} tickLine={false} />
                                    <YAxis type="category" dataKey="name"
                                        width={105}
                                        tick={{ fill: "#8290a5", fontSize: 11 }}
                                        axisLine={false} tickLine={false} />
                                    <Tooltip />
                                    <Bar dataKey="total" fill="#8b75df"
                                        radius={[0, 6, 6, 0]} barSize={22} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="chart-empty">Applications by job role will appear here.</div>
                    )}
                </article>
            </section>

            <section className="stats-grid">
                <StatCard label="Shortlisted" value={shortlistedCount}
                    note="Moving to next stage" icon={CheckCircle2} tone="blue" />

                <StatCard label="Interviews" value={interviewCount}
                    note="Interview stage" icon={Users} tone="violet" />

                <StatCard label="Selection rate" value={`${selectionRate}%`}
                    note="Selected out of applications" icon={TrendingUp} tone="green" />

                <StatCard label="Total applications" value={applications.length}
                    note="Overall recruitment activity" icon={Activity} tone="amber" />
            </section>

            <section className="surface recent-panel">
                <div className="panel-heading">
                    <div>
                        <h2>Recent applications</h2>
                        <p>Latest activity in your recruitment pipeline</p>
                    </div>
                    <button className="text-button"
                        onClick={() => onNavigate("Applications")}>
                        See all applications
                    </button>
                </div>

                {recent.length ? (
                    <div className="table-scroll">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Candidate</th>
                                    <th>Position</th>
                                    <th>Applied on</th>
                                    <th>Current stage</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recent.map(item => {
                                    const candidateName = item.candidate_name ||
                                        `${item.first_name || ""} ${item.last_name || ""}`.trim() ||
                                        "Unknown candidate";

                                    return (
                                        <tr key={item.application_id}>
                                            <td>
                                                <div className="person-cell">
                                                    <div className="person-avatar">
                                                        {candidateName.split(" ")
                                                            .map(part => part[0])
                                                            .slice(0, 2)
                                                            .join("")
                                                            .toUpperCase()}
                                                    </div>
                                                    <strong>{candidateName}</strong>
                                                </div>
                                            </td>
                                            <td>{item.job_title || "—"}</td>
                                            <td>{formatDate(item.application_date)}</td>
                                            <td><StatusBadge status={item.status} /></td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="chart-empty">No applications have been recorded yet.</div>
                )}
            </section>
        </>
    );
}
