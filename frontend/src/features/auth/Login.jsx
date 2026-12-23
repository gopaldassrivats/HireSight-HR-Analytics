import { useState } from "react";
import { Activity, ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

export default function Login({ onLogin, error, loading }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [localError, setLocalError] = useState("");

    async function submit(event) {
        event.preventDefault();
        setLocalError("");
        if (!email.trim() || !password) return setLocalError("Enter your email and password.");
        await onLogin({ email: email.trim(), password });
    }

    return (
        <div className="login-screen">
            <section className="login-panel">
                <div className="login-brand"><span className="login-brand-icon"><Activity size={23} /></span><span>HireSight</span></div>
                <div className="login-heading"><span className="login-eyebrow">RECRUITER WORKSPACE</span><h1>Welcome back</h1><p>Sign in to manage your recruitment pipeline.</p></div>
                <form className="login-form" onSubmit={submit}>
                    <label className="login-field"><span>Email address</span><div><Mail size={18} /><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="recruiter@company.com" autoComplete="username" /></div></label>
                    <label className="login-field"><span>Password</span><div><LockKeyhole size={18} /><input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" autoComplete="current-password" /><button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
                    {(localError || error) && <p className="login-error">{localError || error}</p>}
                    <button className="login-submit" type="submit" disabled={loading}>{loading ? "Signing in..." : <>Sign in <ArrowRight size={18} /></>}</button>
                </form>
                <p className="login-footnote">Secure access for your recruitment team.</p>
            </section>
            <aside className="login-visual"><div className="login-visual-content"><span className="visual-kicker">HIRING, MADE CLEAR</span><h2>Build better teams with insights that move you forward.</h2><p>One workspace for candidates, job openings and every stage of your hiring journey.</p><div className="visual-stat-row"><div><strong>01</strong><span>Track candidates</span></div><div><strong>02</strong><span>Manage openings</span></div><div><strong>03</strong><span>Measure progress</span></div></div></div><div className="visual-orb visual-orb-one" /><div className="visual-orb visual-orb-two" /></aside>
        </div>
    );
}
