"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import { getDefaultRoute } from "../../../utils/roleAccess";

export default function LoginPage() {
  const router = useRouter();
  const { user, login, isLoading: authLoading } = useAuth();
  const [loginType, setLoginType] = useState<'workEmail' | 'personalEmail' | 'nationalId'>('workEmail');
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && user) {
      const defaultRoute = getDefaultRoute(user.roles);
      router.replace(defaultRoute);
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!password) {
      setMessage("Password is required");
      return;
    }
    
    if (!identifier) {
      setMessage(`Please enter your ${loginType === 'workEmail' ? 'work email' : loginType === 'personalEmail' ? 'personal email' : 'national ID'}`);
      return;
    }
    
    setIsLoading(true);
    setMessage("");

    try {
      await login(identifier, password, loginType);
      setMessage("Login successful! Redirecting...");
    } catch (error: any) {
      console.error("Login error:", error);
      setMessage(error.message || "Login failed. Please check your credentials.");
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-slate-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-slate-50 relative">
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23334155' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      ></div>
      
      <div className="max-w-md w-full relative z-10 shadow-2xl bg-white rounded-xl overflow-hidden">
        <div className="p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-slate-900">HR Management System</h1>
            <p className="text-slate-500 mt-2">Sign in to your account</p>
          </div>

          {/* Login type selector */}
          <div className="flex rounded-lg bg-slate-100 p-1 mb-6">
            <button
              type="button"
              onClick={() => { setLoginType('workEmail'); setIdentifier(''); }}
              className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
                loginType === 'workEmail'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Work Email
            </button>
            <button
              type="button"
              onClick={() => { setLoginType('nationalId'); setIdentifier(''); }}
              className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
                loginType === 'nationalId'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              National ID
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="identifier" className="block text-sm font-medium text-slate-700">
                {loginType === 'workEmail' ? 'Work Email' : loginType === 'personalEmail' ? 'Personal Email' : 'National ID'}
              </label>
              <input
                id="identifier"
                name="identifier"
                type={loginType.includes('Email') ? 'email' : 'text'}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={loginType === 'workEmail' ? 'you@company.com' : loginType === 'personalEmail' ? 'you@email.com' : 'Enter national ID'}
                disabled={isLoading}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                disabled={isLoading}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <button 
              type="submit" 
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </button>

            {message && (
              <div
                className={`mt-4 p-4 rounded-lg text-sm ${
                  message.includes("success")
                    ? "bg-green-50 text-green-600 border border-green-200"
                    : "bg-red-50 text-red-600 border border-red-200"
                }`}
              >
                {message}
              </div>
            )}
          </form>

          <div className="mt-6 pt-6 border-t border-slate-200">
            <p className="text-xs text-slate-500 text-center">
              Are you a candidate?{' '}
              <button 
                onClick={() => router.push('/candidate')}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Apply for jobs
              </button>
            </p>
          </div>
        </div>

        {/* Test accounts info */}
        <div className="bg-slate-50 px-8 py-4 border-t border-slate-200">
          <details className="text-xs text-slate-500">
            <summary className="cursor-pointer font-medium text-slate-600 hover:text-slate-800">
              Test Accounts (Development Only)
            </summary>
            <div className="mt-3 space-y-1.5 pl-2">
              <p><strong>System Admin:</strong> nationalId: 13000001, password: maadawy@00</p>
              <p><strong>HR Manager:</strong> sama@company.com, password: sama@99</p>
              <p><strong>HR Admin:</strong> mariam@company.com, password: mariam@64</p>
              <p><strong>HR Employee:</strong> fares@company.com, password: fares@77</p>
              <p><strong>Recruiter:</strong> lilly@company.com, password: lilly@2312</p>
              <p><strong>Job Candidate:</strong> salma@company.com, password: salma@11</p>
              <p><strong>Dept. Head:</strong> dephead@company.com, password: head@111</p>
              <p><strong>Dept. Employee:</strong> mohameda@company.com, password: mohamed@99</p>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
