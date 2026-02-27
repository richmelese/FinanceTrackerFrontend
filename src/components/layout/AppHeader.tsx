import { useEffect, useState } from "react";
import { api } from "@/services/api";
import { LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";

interface ProfileData {
  id: number;
  FullName: string;
  username: string;
  email: string;
}

export function AppHeader() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.profile();
        if (res.success) {
          setProfile(res.data); // backend response
        } else {
          setError(res.message || "Failed to fetch profile");
        }
      } catch (err: any) {
        console.error("Failed to load profile", err);
        setError("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    navigate("/login");
  };

  const goToProfile = () => {
    navigate("/profile");
  };

  return (
    <header className="flex justify-between items-center border-b px-6 py-3 bg-white">
      <h1 className="text-lg font-semibold">Dashboard</h1>

      <div className="flex items-center gap-3">
        {loading && <p className="text-sm text-gray-500">Loading...</p>}
        {error && <p className="text-sm text-red-500">{error}</p>}

        {profile && (
          <>
            {/* Name + Email */}
            <div className="text-sm leading-tight hidden md:block">
              <p className="font-medium">{profile.FullName}</p>
              <p className="text-gray-500">{profile.email}</p>
            </div>

            {/* Avatar + dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center font-bold">
                  {profile.FullName?.[0] || "👤"}
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={goToProfile}>
                  <User className="mr-2 h-4 w-4" /> Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </div>
    </header>
  );
}