import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Building2,
  Home,
  KeyRound,
  Shield,
  Truck,
  Users,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import EcoLogo from "../components/EcoLogo";
import { api, saveAuth } from "../api";

const ROLES = [
  {
    id: "admin",
    label: "Administrator",
    subtitle: "Municipal Authority Control Center",
    icon: Shield,
    demoUser: "admin",
    demoPass: "admin123",
  },
  {
    id: "household",
    label: "Household / Business",
    subtitle: "Submit & Track Waste Requests",
    icon: Home,
    demoUser: "citizen",
    demoPass: "citizen123",
  },
  {
    id: "driver",
    label: "Collection Driver",
    subtitle: "Mobile Route & Pickup Updates",
    icon: Truck,
    demoUser: "driver1",
    demoPass: "driver123",
  },
  {
    id: "team",
    label: "Municipal Collection Team",
    subtitle: "Coordinate Fleet & Operations",
    icon: Users,
    demoUser: "team",
    demoPass: "team123",
  },
];

export default function AuthPage({ onAuthSuccess }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialMode = searchParams.get("mode") || "login";
  const initialRole = searchParams.get("role") || "admin";

  const [mode, setMode] = useState(initialMode); // login | register | forgot
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [identifier, setIdentifier] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [organization, setOrganization] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRoleSelect = (roleObj) => {
    setSelectedRole(roleObj.id);
    if (mode === "login") {
      setIdentifier(roleObj.demoUser);
      setPassword(roleObj.demoPass);
    }
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      if (mode === "login") {
        const res = await api.login({ identifier, password, role: selectedRole });
        saveAuth(res.access_token, res.user);
        if (onAuthSuccess) onAuthSuccess(res.user);
        navigate("/app");
      } else if (mode === "register") {
        const res = await api.register({
          username,
          email,
          full_name: fullName,
          password,
          role: selectedRole,
          phone,
          organization,
        });
        saveAuth(res.access_token, res.user);
        if (onAuthSuccess) onAuthSuccess(res.user);
        navigate("/app");
      } else if (mode === "forgot") {
        const res = await api.forgotPassword({ email, new_password: newPassword || undefined });
        setInfo(res.message);
        if (newPassword) setMode("login");
      }
    } catch (err) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const quickDemoLogin = async (roleObj) => {
    setSelectedRole(roleObj.id);
    setError("");
    setLoading(true);
    try {
      const res = await api.login({
        identifier: roleObj.demoUser,
        password: roleObj.demoPass,
        role: roleObj.id,
      });
      saveAuth(res.access_token, res.user);
      if (onAuthSuccess) onAuthSuccess(res.user);
      navigate("/app");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/40 to-slate-100 flex flex-col justify-center py-8 px-4">
      <div className="max-w-5xl w-full mx-auto">
        <div className="flex items-center justify-between mb-6">
          <EcoLogo />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-green-900"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel: Role Selection + 1-Click Demo Access */}
          <div className="lg:col-span-5 bg-green-950 text-white p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                  Role-Based Access Control
                </span>
                <h2 className="text-2xl font-extrabold mt-1">Select Your Role</h2>
                <p className="text-xs text-emerald-100/80 mt-1">
                  Each role launches a dedicated EcoRoute AI workspace tailored to municipal operations.
                </p>
              </div>

              <div className="space-y-2.5">
                {ROLES.map((r) => {
                  const Icon = r.icon;
                  const active = selectedRole === r.id;
                  return (
                    <div
                      key={r.id}
                      onClick={() => handleRoleSelect(r)}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                        active
                          ? "bg-emerald-600/25 border-emerald-400 shadow-sm"
                          : "bg-white/5 border-white/10 hover:bg-white/10"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${active ? "bg-emerald-500 text-green-950" : "bg-white/10 text-emerald-200"}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-sm font-bold">{r.label}</div>
                          <div className="text-[11px] text-emerald-100/75">{r.subtitle}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          quickDemoLogin(r);
                        }}
                        className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-400 text-green-950 hover:bg-emerald-300 shrink-0 cursor-pointer"
                      >
                        Demo Login
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 text-[11px] text-emerald-200/80 space-y-1">
              <div className="font-semibold text-white">SIH 2026 Jury Quick-Demo Credentials:</div>
              <div>Admin: admin / admin123 · Citizen: citizen / citizen123</div>
              <div>Driver: driver1 / driver123 · Team: team / team123</div>
            </div>
          </div>

          {/* Right Panel: Form */}
          <div className="lg:col-span-7 p-6 sm:p-10">
            <div className="flex gap-2 bg-slate-100 p-1 rounded-xl mb-6 w-fit">
              {[
                { id: "login", label: "Login" },
                { id: "register", label: "Register" },
                { id: "forgot", label: "Forgot Password" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMode(tab.id);
                    setError("");
                    setInfo("");
                  }}
                  className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                    mode === tab.id ? "bg-white text-green-950 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <h3 className="text-2xl font-extrabold text-slate-900 mb-1">
              {mode === "login"
                ? `Sign in as ${ROLES.find((r) => r.id === selectedRole)?.label}`
                : mode === "register"
                ? `Create ${ROLES.find((r) => r.id === selectedRole)?.label} Account`
                : "Reset Account Password"}
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              {mode === "login"
                ? "Enter your email or username and password to access your dashboard."
                : mode === "register"
                ? "Register a new user account stored persistently in the EcoRoute AI database."
                : "Enter your registered email and new password to recover access."}
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                {error}
              </div>
            )}
            {info && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" /> {info}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "login" && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email or Username</label>
                    <input
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="e.g. admin or admin@ecoroute.in"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                    <input
                      required
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  </div>
                </>
              )}

              {mode === "register" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Aarav Patel"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Username</label>
                    <input
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. aarav_p"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="aarav@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                    <input
                      required
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create password"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91-98xxx-xxxxx"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Household / Business / Unit</label>
                    <input
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Optional organization"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  </div>
                </div>
              )}

              {mode === "forgot" && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Registered Email</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. citizen@ecoroute.in"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">New Password</label>
                    <input
                      required
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                {loading
                  ? "Authenticating..."
                  : mode === "login"
                  ? "Login to Dashboard"
                  : mode === "register"
                  ? "Create Account & Continue"
                  : "Reset Password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
