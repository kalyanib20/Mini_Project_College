import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch } from "@/services/api";

export function LoginPage() {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      toast({ title: `Welcome back, ${user.fullName}`, variant: "success" });
      navigate(user.role === "ADMIN" && from === "/" ? "/admin" : from, { replace: true });
    } catch (err) {
      toast({
        title: "Sign in failed",
        description: err instanceof Error ? err.message : "Invalid credentials",
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-[#e3e5ea] bg-white p-8 shadow-xs">
        <h1 className="font-display text-2xl font-bold text-[#14151a]">Sign in to NEXORA</h1>
        <p className="mt-1 text-sm text-[#646775]">
          {from !== "/"
            ? "Sign in or create an account to browse products, save items, and checkout."
            : "Access your orders, wishlist, and personalized bag."}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="text-xs font-medium text-[#646775]">
              Email address
            </label>
            <Input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1"
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="text-xs font-medium text-[#646775]">
                Password
              </label>
              <Link to="/forgot-password" className="text-xs font-medium text-[#9a5b25] hover:underline">
                Forgot password?
              </Link>
            </div>
            <Input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1"
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#646775]">
          New to NEXORA?{" "}
          <Link to="/register" state={{ from }} className="font-medium text-[#14151a] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register({ fullName, email, password, phone: phone || undefined });
      toast({ title: "Account created!", description: "Welcome to NEXORA.", variant: "success" });
      navigate(from, { replace: true });
    } catch (err) {
      toast({
        title: "Registration failed",
        description: err instanceof Error ? err.message : "Please check your details",
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-[#e3e5ea] bg-white p-8 shadow-xs">
        <h1 className="font-display text-2xl font-bold text-[#14151a]">Create Account</h1>
        <p className="mt-1 text-sm text-[#646775]">
          Join NEXORA for faster checkout and order tracking.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="text-xs font-medium text-[#646775]">Full Name</label>
            <Input id="reg-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label htmlFor="reg-email" className="text-xs font-medium text-[#646775]">Email address</label>
            <Input id="reg-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label htmlFor="reg-phone" className="text-xs font-medium text-[#646775]">Phone (optional)</label>
            <Input id="reg-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label htmlFor="reg-password" className="text-xs font-medium text-[#646775]">Password</label>
            <Input
              id="reg-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 chars, upper, lower & number"
              className="mt-1"
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#646775]">
          Already have an account?{" "}
          <Link to="/login" state={{ from }} className="font-medium text-[#14151a] hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [devToken, setDevToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiFetch<{ message: string; devResetToken?: string }>("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      toast({ title: "Reset requested", description: data.message, variant: "success" });
      if (data.devResetToken) setDevToken(data.devResetToken);
    } catch (err) {
      toast({ title: "Request failed", description: err instanceof Error ? err.message : "Error", variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-[#e3e5ea] bg-white p-8 shadow-xs space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#14151a]">Reset Password</h1>
        <p className="text-sm text-[#646775]">
          Enter your email to generate a secure, single-use password reset token.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Generating..." : "Send Reset Link"}
          </Button>
        </form>
        {devToken && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 space-y-2">
            <p className="font-semibold">Development Reset Token (no SMTP configured):</p>
            <code className="block break-all font-mono">{devToken}</code>
            <Link to={`/reset-password?token=${devToken}`} className="inline-block font-semibold underline">
              Continue to Reset Password →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [token, setToken] = useState(params.get("token") || "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiFetch("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      toast({ title: "Password updated", description: "Please sign in with your new password.", variant: "success" });
      navigate("/login");
    } catch (err) {
      toast({ title: "Reset failed", description: err instanceof Error ? err.message : "Invalid token", variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-[#e3e5ea] bg-white p-8 shadow-xs space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#14151a]">Set New Password</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-[#646775]">Reset Token</label>
            <Input required value={token} onChange={(e) => setToken(e.target.value)} className="mt-1 font-mono text-xs" />
          </div>
          <div>
            <label className="text-xs font-medium text-[#646775]">New Password</label>
            <Input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1" />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Updating..." : "Update Password"}
          </Button>
        </form>
      </div>
    </div>
  );
}
