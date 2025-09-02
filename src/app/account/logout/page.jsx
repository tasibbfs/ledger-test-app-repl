import { useEffect } from "react";
import useAuth from "@/utils/useAuth";
import { LogOut } from "lucide-react";

export default function LogoutPage() {
  const { signOut } = useAuth();

  useEffect(() => {
    // Auto-logout when the page loads
    const handleLogout = async () => {
      await signOut({
        callbackUrl: "/account/signin",
        redirect: true,
      });
    };
    
    handleLogout();
  }, [signOut]);

  return (
    <div className="min-h-screen bg-white dark:bg-[#121212] font-['Nanum_Gothic'] flex items-center justify-center p-4">
      <link
        href="https://fonts.googleapis.com/css2?family=Nanum+Gothic:wght@400;600;700;800&display=swap"
        rel="stylesheet"
      />
      
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#EFEFEF] dark:border-[#2A2A2A] p-8 shadow-lg text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-[#E9D2FF] to-[#F4E8FF] rounded-full flex items-center justify-center mx-auto mb-4">
            <LogOut className="w-8 h-8 text-[#141518]" />
          </div>
          <h1 className="text-2xl font-[800] text-[#141518] dark:text-[#E1E1E1] mb-2">
            Signing out...
          </h1>
          <p className="text-sm text-[#7E8693] dark:text-[#9CA3AF]">
            Please wait while we sign you out
          </p>
          <div className="flex justify-center mt-6">
            <div className="w-6 h-6 border-2 border-[#141518]/30 border-t-[#141518] rounded-full animate-spin"></div>
          </div>
        </div>
      </div>
    </div>
  );
}