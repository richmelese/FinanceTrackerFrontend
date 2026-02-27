// src/pages/ProfilePage.tsx
import { useEffect, useState, ChangeEvent, FormEvent } from "react";
import { api } from "@/services/api";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";

interface ProfileData {
  id: number;
  FullName: string;
  username: string;
  email: string;
}

export function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    FullName: "",
    username: "",
    email: "",
  });
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.profile();
        setProfile(res.data);
        setFormData({
          FullName: res.data.FullName,
          username: res.data.username,
          email: res.data.email,
        });
      } catch (err: any) {
        console.error(err);
        setError(err?.response?.data?.message || "Failed to fetch profile");
      }
    };
    fetchProfile();
  }, []);

  // Handle input change
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Submit edit profile
  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setMessage(null);
    setError(null);

    try {
      const updated = await api.editProfile(formData);
      setProfile(updated.data);
      setEditMode(false);
      setMessage(updated.message || "Profile updated successfully");
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.message || "Failed to update profile");
    }
  };

  // Delete account
  const handleDelete = async () => {
    if (!profile) return;
    if (!confirm("Are you sure you want to delete your account?")) return;

    try {
      const res = await api.deleteProfile(profile.id);
      localStorage.removeItem("auth_token");

      alert(res?.message || "Account deleted successfully");
      window.location.href = "/login";
    } catch (err: any) {
      console.error(err);
      alert(err?.response?.data?.message || "Failed to delete account");
    }
  };

  return (
    <AppLayout>
      {/* Full width page wrapper */}
      <div className="w-full max-w-7xl mx-auto px-6 py-8 space-y-6">

        {/* Edit Profile Section */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Edit Profile</h2>
            <p className="text-sm text-gray-500 mt-1">Update your account details</p>
          </div>

          {/* Backend messages */}
          {message && (
            <div className="mb-4 rounded-lg bg-green-50 p-4 text-sm text-green-700 border border-green-200">
              {message}
            </div>
          )}
          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-200">
              {error}
            </div>
          )}

          {profile && (
            <>
              {editMode ? (
                <form onSubmit={handleEditSubmit} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="FullName"
                      value={formData.FullName}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                      placeholder="Enter your full name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Username
                    </label>
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                      placeholder="Choose a username"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                      placeholder="Enter your email"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      placeholder="Enter new password (leave blank to keep current)"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors">
                      Save Changes
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setEditMode(false)} className="border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 font-medium px-6 py-2.5 rounded-lg transition-colors">
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    <div className="pb-4 border-b border-gray-100">
                      <div className="text-sm text-gray-500 mb-1">Full Name</div>
                      <div className="text-base font-medium text-gray-900">{profile.FullName}</div>
                    </div>
                    
                    <div className="pb-4 border-b border-gray-100">
                      <div className="text-sm text-gray-500 mb-1">Username</div>
                      <div className="text-base font-medium text-gray-900">{profile.username}</div>
                    </div>
                    
                    <div className="pb-2">
                      <div className="text-sm text-gray-500 mb-1">Email</div>
                      <div className="text-base font-medium text-gray-900">{profile.email}</div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button onClick={() => setEditMode(true)} className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors">
                      Edit Profile
                    </Button>
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* Delete Account Section */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Account</h3>
          <p className="text-sm text-gray-600 mb-5">
            This action is irreversible. You will lose all your transaction records.
          </p>
          
          <Button variant="destructive" onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors">
            Delete Account
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}