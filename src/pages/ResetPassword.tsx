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
      if (event === "PASSWORD_RECOVERY" || session) {
        recoveryDetected = true;
        setRecoveryReady(true);
        setCheckingRecovery(false);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted || recoveryDetected) return;
      setRecoveryReady(Boolean(data.session));
      setCheckingRecovery(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleRequestReset = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await requestPasswordReset(email);
      setMessage("If that email has an account, a password reset link is on its way.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to send the reset email.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Use at least 8 characters for your new password.");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      await updatePassword(password);
      setUpdated(true);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Unable to update the password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-shell min-h-screen bg-page px-4 py-6 sm:px-6 md:py-10">
      <div className="admin-login-backdrop" aria-hidden="true" />
      <div className="relative z-[1] flex min-h-[calc(100vh-3rem)] items-center justify-center">
        <div className="admin-login-panel animate-fade-in">
          <div className="mb-8 flex items-center justify-center gap-3">
            <Feather className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-heading font-bold text-foreground">
              {recoveryReady ? "Choose a new password" : "Reset your password"}
            </h1>
          </div>

          {checkingRecovery ? (
            <p className="font-ui text-sm text-muted-foreground">Checking your recovery link...</p>
          ) : updated ? (
            <div className="space-y-5">
              <p className="font-ui text-sm text-foreground/80">
                Your password has been updated. You can now sign in with it.
              </p>
              <Button asChild className="h-11 w-full font-ui tracking-wide">
                <Link to="/admin">Return to admin login</Link>
              </Button>
            </div>
          ) : recoveryReady ? (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <p className="font-ui text-sm text-muted-foreground">
                Enter a new password for your admin account.
              </p>
              <div>
                <Label htmlFor="new-password" className="font-ui text-sm text-foreground/80">New password</Label>
                <div className="relative mt-1">
                  <Input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="h-11 rounded-md bg-background/65 border-border/80 pr-11 font-ui text-foreground"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <Label htmlFor="confirm-password" className="font-ui text-sm text-foreground/80">Confirm password</Label>
                <div className="relative mt-1">
                  <Input
                    id="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    className="h-11 rounded-md bg-background/65 border-border/80 pr-11 font-ui text-foreground"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowConfirmPassword((current) => !current)}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              {error && <p className="font-ui text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={loading} className="h-11 w-full font-ui tracking-wide">
                {loading ? "Updating password..." : "Update password"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleRequestReset} className="space-y-4">
              <p className="font-ui text-sm text-muted-foreground">
                Enter your admin email and we’ll send you a secure recovery link.
              </p>
              <div>
                <Label htmlFor="reset-email" className="font-ui text-sm text-foreground/80">Email</Label>
                <Input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-1 h-11 rounded-md bg-background/65 border-border/80 font-ui text-foreground placeholder:text-muted-foreground"
                  required
                />
              </div>
              {error && <p className="font-ui text-sm text-destructive">{error}</p>}
              {message && <p className="font-ui text-sm text-emerald-300">{message}</p>}
              <Button type="submit" disabled={loading} className="h-11 w-full font-ui tracking-wide">
                {loading ? "Sending link..." : "Send recovery link"}
              </Button>
            </form>
          )}

          <Button asChild type="button" variant="outline" className="mt-4 h-11 w-full border-border/70 bg-background/35 font-ui text-foreground/90 hover:bg-background/55">
            <Link to="/admin" className="gap-2">
              <ArrowLeft className="h-4 w-4" /> Return to admin login
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
