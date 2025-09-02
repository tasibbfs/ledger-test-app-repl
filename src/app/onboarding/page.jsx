import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { User, ArrowRight, Loader2 } from "lucide-react";

export default function OnboardingPage() {
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState(null);
  
  const { data: user, loading: userLoading } = useUser();
  const queryClient = useQueryClient();

  // Redirect if user already has a profile
  useEffect(() => {
    if (user && user.username) {
      window.location.href = '/';
    }
  }, [user]);

  const createProfileMutation = useMutation({
    mutationFn: async ({ username, full_name }) => {
      const response = await fetch('/api/users/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, full_name }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create profile');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      window.location.href = '/';
    },
    onError: (error) => {
      setError(error.message);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    if (!username.trim()) {
      setError("Username is required");
      return;
    }

    createProfileMutation.mutate({
      username: username.trim(),
      full_name: fullName.trim() || username.trim(),
    });
  };

  if (userLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#121212] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#7E8693] dark:text-[#9CA3AF]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#121212] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-[800] text-[#141518] dark:text-[#E1E1E1] mb-4">
            Please Sign In
          </h1>
          <a
            href="/account/signin"
            className="px-6 py-3 bg-[#141518] dark:bg-[#E1E1E1] text-white dark:text-[#141518] rounded-lg font-[600] hover:bg-[#2a2b2f] dark:hover:bg-[#D1D1D1] transition-colors"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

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
            <div className="w-16 h-16 bg-gradient-to-r from-[#BFF2F9] to-[#E6FBFE] rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8 text-[#141518]" />
            </div>
            <h1 className="text-2xl font-[800] text-[#141518] dark:text-[#E1E1E1] mb-2">
              Complete Your Profile
            </h1>
            <p className="text-sm text-[#7E8693] dark:text-[#9CA3AF]">
              Just a few more details to get started
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Field */}
            <div className="space-y-2">
              <label className="block text-sm font-[600] text-[#141518] dark:text-[#E1E1E1]">
                Username *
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

            {/* Full Name Field */}
            <div className="space-y-2">
              <label className="block text-sm font-[600] text-[#141518] dark:text-[#E1E1E1]">
                Full Name (Optional)
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-3 py-3 border border-[#DADADA] dark:border-[#404040] rounded-lg bg-white dark:bg-[#1E1E1E] text-[#141518] dark:text-[#E1E1E1] placeholder-[#7E8693] dark:placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#006ECF] dark:focus:ring-[#4A9EFF] focus:border-transparent text-sm"
              />
            </div>

            {/* Current Email Display */}
            <div className="space-y-2">
              <label className="block text-sm font-[600] text-[#141518] dark:text-[#E1E1E1]">
                Email
              </label>
              <div className="px-3 py-3 bg-[#F7F7F7] dark:bg-[#262626] border border-[#DADADA] dark:border-[#404040] rounded-lg text-sm text-[#7E8693] dark:text-[#9CA3AF]">
                {user.email}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={createProfileMutation.isLoading}
              className="w-full bg-[#141518] dark:bg-[#E1E1E1] text-white dark:text-[#141518] py-3 rounded-lg font-[600] text-sm hover:bg-[#2a2b2f] dark:hover:bg-[#D1D1D1] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {createProfileMutation.isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating profile...</span>
                </>
              ) : (
                <>
                  <span>Complete Setup</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Info */}
          <div className="mt-6 p-4 bg-[#F7F7F7] dark:bg-[#262626] rounded-lg">
            <p className="text-xs text-[#7E8693] dark:text-[#9CA3AF]">
              Your username will be used to identify you in the system and cannot be changed later.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}