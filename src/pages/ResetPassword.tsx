import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Feather } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { requestPasswordReset, updatePassword } from "@/services/auth";

const ResetPassword = () => {
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [checkingRecovery, setCheckingRecovery] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    let mounted = true;
    let recoveryDetected = false;
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) { recoveryDetected = true; setRecoveryReady(true); setCheckingRecovery(false); }
    });
    supabase.auth.getSession().then(({ data }) => { if (mounted && !recoveryDetected) { setRecoveryReady(Boolean(data.session)); setCheckingRecovery(false); } });
    return () => { mounted = false; listener.subscription.unsubscribe(); };
  }, []);

  const handleRequestReset = async (event: React.FormEvent) => {
    event.preventDefault(); setLoading(true); setError(""); setMessage("");
    try { await requestPasswordReset(email); setMessage("If that email has an account, a password reset link is on its way."); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Unable to send the reset email."); }
    finally { setLoading(false); }
  };

  const handleUpdatePassword = async (event: React.FormEvent) => {
    event.preventDefault(); setLoading(true); setError(""); setMessage("");
    if (password.length < 8) { setError("Use at least 8 characters for your new password."); setLoading(false); return; }
    if (password !== confirmPassword) { setError("The passwords do not match."); setLoading(false); return; }
    try { await updatePassword(password); setUpdated(true); }
    catch (updateError) { setError(updateError instanceof Error ? updateError.message : "Unable to update the password."); }
    finally { setLoading(false); }
  };

  const passwordField = (id: string, label: string, value: string, setValue: (next: string) => void, visible: boolean, setVisible: (next: boolean) => void) => (
    <div className="field-group"><Label htmlFor={id} className="field-label">{label}</Label><div className="password-field"><Input id={id} type={visible ? "text" : "password"} value={value} onChange={(event) => setValue(event.target.value)} className="field-input" minLength={8} required /><button type="button" className="password-toggle" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></div>
  );

  return (
    <div className="auth-page">
      <section className="auth-card animate-fade-in" style={{ width: "min(440px, 100%)" }}>
        <div className="brand-lockup"><span className="brand-mark"><Feather size={18} strokeWidth={1.8} /></span><div><p className="brand-name">Writing desk</p><p className="brand-caption">Account access</p></div></div>
        <h1 className="auth-card-title" style={{ marginTop: "28px" }}>{recoveryReady ? "Choose a new password" : "Reset your password"}</h1>
        {checkingRecovery ? <div className="loading-bar" /> : updated ? <div className="auth-form"><p className="field-help">Your password has been updated. You can now sign in with it.</p><Button asChild className="organic-button"><Link to="/admin">Return to writing desk</Link></Button></div> : recoveryReady ? <form onSubmit={handleUpdatePassword} className="auth-form"><p className="field-help">Enter a new password for your writing desk account.</p>{passwordField("new-password", "New password", password, setPassword, showPassword, setShowPassword)}{passwordField("confirm-password", "Confirm password", confirmPassword, setConfirmPassword, showConfirmPassword, setShowConfirmPassword)}{error && <p className="auth-error">{error}</p>}<Button type="submit" disabled={loading} className="organic-button">{loading ? "Updating…" : "Update password"}</Button></form> : <form onSubmit={handleRequestReset} className="auth-form"><p className="field-help">Enter your admin email and we&apos;ll send a secure recovery link.</p><div className="field-group"><Label htmlFor="reset-email" className="field-label">Email</Label><Input id="reset-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="field-input" required /></div>{error && <p className="auth-error">{error}</p>}{message && <p className="field-help">{message}</p>}<Button type="submit" disabled={loading} className="organic-button">{loading ? "Sending…" : "Send recovery link"}</Button></form>}
        <Button asChild variant="outline" className="organic-button-outline" style={{ width: "100%", marginTop: "10px" }}><Link to="/admin"><ArrowLeft size={15} /> Return to sign in</Link></Button>
      </section>
    </div>
  );
};

export default ResetPassword;
