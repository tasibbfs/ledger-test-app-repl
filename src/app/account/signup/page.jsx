import { useState } from "react";
import useAuth from "@/utils/useAuth";
import { UserPlus, Mail, Lock, User, Eye, EyeOff } from "lucide-react";

export default function SignUpPage() {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { signUpWithCredentials } = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!email || !password || !confirmPassword || !username) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      setLoading(false);
      return;
    }

    try {
      // First create the account using the auth system
      await signUpWithCredentials({
        email,
        password,
        callbackUrl: "/account/signin?message=account-created",
        redirect: false,
      });

      // Show success and redirect to signin
      window.location.href = "/account/signin?message=account-created";
    } catch (err) {
      setError("Failed to create account. Email may already exist.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#121212] font-['Nanum_Gothic'] flex items-center justify-center p-4">
      <link
        href="https://fonts.googleapis.com/css2?family=Nanum+Gothic:wght@400;600;700;800&display=swap"
        rel="stylesheet"
      />

      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#EFEFEF] dark:border-[#2A2A2A] p-8 shadow-lg">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-[#C4F6C8] to-[#E5FCEF] rounded-full flex items-center justify-center mx-auto mb-4">
              <UserPlus className="w-8 h-8 text-[#141518]" />
            </div>
            <h1 className="text-2xl font-[800] text-[#141518] dark:text-[#E1E1E1] mb-2">
              Create Account
            </h1>
            <p className="text-sm text-[#7E8693] dark:text-[#9CA3AF]">
              Join the ledger management system
            </p>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} className="space-y-6">
            {/* Username Field */}
            <div className="space-y-2">
              <label className="block text-sm font-[600] text-[#141518] dark:text-[#E1E1E1]">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#7E8693] dark:text-[#9CA3AF]" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Choose a username"
                  className="w-full pl-10 pr-4 py-3 border border-[#DADADA] dark:border-[#404040] rounded-lg bg-white dark:bg-[#1E1E1E] text-[#141518] dark:text-[#E1E1E1] placeholder-[#7E8693] dark:placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#006ECF] dark:focus:ring-[#4A9EFF] focus:border-transparent text-sm"
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <label className="block text-sm font-[600] text-[#141518] dark:text-[#E1E1E1]">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#7E8693] dark:text-[#9CA3AF]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full pl-10 pr-4 py-3 border border-[#DADADA] dark:border-[#404040] rounded-lg bg-white dark:bg-[#1E1E1E] text-[#141518] dark:text-[#E1E1E1] placeholder-[#7E8693] dark:placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#006ECF] dark:focus:ring-[#4A9EFF] focus:border-transparent text-sm"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="block text-sm font-[600] text-[#141518] dark:text-[#E1E1E1]">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#7E8693] dark:text-[#9CA3AF]" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  className="w-full pl-10 pr-12 py-3 border border-[#DADADA] dark:border-[#404040] rounded-lg bg-white dark:bg-[#1E1E1E] text-[#141518] dark:text-[#E1E1E1] placeholder-[#7E8693] dark:placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#006ECF] dark:focus:ring-[#4A9EFF] focus:border-transparent text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#7E8693] dark:text-[#9CA3AF] hover:text-[#141518] dark:hover:text-[#E1E1E1] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-2">
              <label className="block text-sm font-[600] text-[#141518] dark:text-[#E1E1E1]">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#7E8693] dark:text-[#9CA3AF]" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  className="w-full pl-10 pr-12 py-3 border border-[#DADADA] dark:border-[#404040] rounded-lg bg-white dark:bg-[#1E1E1E] text-[#141518] dark:text-[#E1E1E1] placeholder-[#7E8693] dark:placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#006ECF] dark:focus:ring-[#4A9EFF] focus:border-transparent text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#7E8693] dark:text-[#9CA3AF] hover:text-[#141518] dark:hover:text-[#E1E1E1] transition-colors"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                <p className="text-sm text-red-600 dark:text-red-400">
                  {error}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#141518] dark:bg-[#E1E1E1] text-white dark:text-[#141518] py-3 rounded-lg font-[600] text-sm hover:bg-[#2a2b2f] dark:hover:bg-[#D1D1D1] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Creating account...</span>
                </>
              ) : (
                <span>Create Account</span>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 text-center">
            <p className="text-sm text-[#7E8693] dark:text-[#9CA3AF]">
              Already have an account?{" "}
              <a
                href="/account/signin"
                className="text-[#006ECF] dark:text-[#4A9EFF] hover:text-[#005BB8] dark:hover:text-[#357AFF] font-[600] transition-colors"
              >
                Sign in
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
