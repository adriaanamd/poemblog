import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Feather } from "lucide-react";
import { loginAdmin } from "@/services/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AdminLoginProps { onLogin: () => void; }

const AdminLogin = ({ onLogin }: AdminLoginProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await loginAdmin(email, password);
      if (!result.isAdmin) {
        setError("This account does not have writing desk access.");
        return;
      }
      onLogin();
    } catch {
      setError("We could not sign you in. Check your email and password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-layout">
        <aside className="auth-aside animate-fade-in">
          <p className="eyebrow">Private writing desk</p>
          <h1 className="auth-title">Make room for the <em>next line.</em></h1>
          <p className="auth-copy">Sign in to revise drafts, add a new poem, and decide which pieces are ready to share.</p>
        </aside>

        <section className="auth-card animate-fade-in" style={{ animationDelay: "100ms" }}>
          <div className="brand-lockup">
            <span className="brand-mark"><Feather size={18} strokeWidth={1.8} /></span>
            <div><p className="brand-name">Writing desk</p><p className="brand-caption">Adriaan&apos;s Hidden Corner</p></div>
          </div>
          <h2 className="auth-card-title" style={{ marginTop: "28px" }}>Welcome back.</h2>
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="field-group">
              <Label htmlFor="email" className="field-label">Email</Label>
              <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="field-input" required />
            </div>
            <div className="field-group">
              <Label htmlFor="password" className="field-label">Password</Label>
              <div className="password-field">
                <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} className="field-input" required />
                <button type="button" className="password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((current) => !current)}>
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}><Link to="/reset-password" className="auth-link">Forgot password?</Link></div>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <Button type="submit" disabled={loading} className="organic-button">{loading ? "Signing in…" : "Sign in"}</Button>
            <Button asChild type="button" variant="outline" className="organic-button-outline"><Link to="/" className="back-link"><ArrowLeft size={15} /> Return home</Link></Button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default AdminLogin;
