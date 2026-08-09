import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { INDIAN_STATES } from "@/lib/constants";

export function LoginForm({ onToggle }: { onToggle: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { refreshRole } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }
    toast.success("Logged in successfully");
    const userId = data.user?.id;
    if (userId) {
      const { data: roleData } = await supabase.from("user_roles").select("role").eq("user_id", userId).maybeSingle();
      await refreshRole();
      const role = roleData?.role;
      if (role === "doctor") navigate("/doctor/dashboard");
      else if (role === "admin") navigate("/admin");
      else if (role === "patient") navigate("/patient/dashboard");
      else navigate("/");
    } else {
      navigate("/");
    }
    setLoading(false);
  };

  return (
    <Card className="w-full max-w-md shadow-2xl border-white/40 bg-white/95 backdrop-blur-md">
      <CardHeader className="text-center">
        <div className="mx-auto mb-3">
          <img src="/logo.png" alt="SwasthyaCare Logo" className="h-16 mx-auto object-contain" />
        </div>
        <CardTitle className="text-2xl font-bold text-primary">Welcome Back</CardTitle>
        <CardDescription>Sign in to your SwasthyaCare account</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleLogin} className="space-y-4 text-left">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <button onClick={onToggle} className="text-primary hover:underline font-medium">Sign Up</button>
        </p>
      </CardContent>
    </Card>
  );
}

export function SignupForm({ onToggle }: { onToggle: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [role, setRole] = useState<string>("patient");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (!state || !district) {
      toast.error("Please select your State and District.");
      setLoading(false);
      return;
    }
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
      if (authError) { toast.error(authError.message); setLoading(false); return; }
      if (!authData.user) { toast.error("Signup failed"); setLoading(false); return; }
      const userId = authData.user.id;
      if (!authData.session) {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) { toast.error(signInError.message || "Please check your email."); setLoading(false); return; }
      }
      await supabase.from("user_roles").insert({ user_id: userId, role: role as "patient" | "doctor" });
      await supabase.from("profiles").update({ state, district }).eq("user_id", userId);
      if (role === "doctor") { await supabase.from("doctors").insert({ user_id: userId, full_name: fullName, state, district }); }
      toast.success("Account created successfully!");
      if (role === "doctor") navigate("/doctor/dashboard");
      else if (role === "patient") navigate("/patient/dashboard");
      else navigate("/");
    } catch (err) { toast.error("Something went wrong."); }
    setLoading(false);
  };

  return (
    <Card className="w-full max-w-md shadow-2xl border-white/40 bg-white/95 backdrop-blur-md overflow-y-auto max-h-[80vh]">
      <CardHeader className="text-center">
        <div className="mx-auto mb-3">
          <img src="/logo.png" alt="SwasthyaCare Logo" className="h-12 mx-auto object-contain" />
        </div>
        <CardTitle className="text-2xl font-bold text-primary">Create Account</CardTitle>
        <CardDescription>Join the SwasthyaCare community</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSignup} className="space-y-3 text-left">
          <div className="space-y-1">
            <Label htmlFor="fullName">Full Name</Label>
            <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="Full Name" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="Email" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="••••••••" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label>State</Label>
              <Select value={state} onValueChange={setState}><SelectTrigger className="h-9"><SelectValue placeholder="State" /></SelectTrigger><SelectContent>{INDIAN_STATES.map((s) => (<SelectItem key={s} value={s}>{s}</SelectItem>))}</SelectContent></Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="district">District</Label>
              <Input id="district" className="h-9" value={district} onChange={(e) => setDistrict(e.target.value)} required placeholder="District" />
            </div>
          </div>
          <div className="space-y-1">
            <Label>I am a</Label>
            <Select value={role} onValueChange={setRole}><SelectTrigger className="h-9"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="patient">Patient</SelectItem><SelectItem value="doctor">Doctor</SelectItem></SelectContent></Select>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>{loading ? "Creating..." : "Sign Up"}</Button>
        </form>
        <p className="mt-3 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <button onClick={onToggle} className="text-primary hover:underline font-medium">Sign In</button>
        </p>
      </CardContent>
    </Card>
  );
}
