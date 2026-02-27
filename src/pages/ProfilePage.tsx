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

      // Display backend message if available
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
      <div className="max-w-lg mx-auto bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Profile</h2>

        {/* Backend messages */}
        {message && <div className="mb-2 rounded-md bg-green-100 p-2 text-green-800">{message}</div>}
        {error && <div className="mb-2 rounded-md bg-red-100 p-2 text-red-800">{error}</div>}

        {profile && (
          <>
            {editMode ? (
              <form onSubmit={handleEditSubmit} className="space-y-3">
                <div>
                  <label className="block font-medium mb-1">Full Name</label>
                  <input
                    type="text"
                    name="FullName"
                    value={formData.FullName}
                    onChange={handleChange}
                    className="w-full border px-3 py-2 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Username</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    className="w-full border px-3 py-2 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full border px-3 py-2 rounded"
                  />
                </div>

                <div className="flex gap-2 mt-2">
                  <Button type="submit">Save</Button>
                  <Button type="button" variant="outline" onClick={() => setEditMode(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <>
                <div className="mb-2">
                  <strong>Full Name:</strong> {profile.FullName}
                </div>
                <div className="mb-2">
                  <strong>Username:</strong> {profile.username}
                </div>
                <div className="mb-4">
                  <strong>Email:</strong> {profile.email}
                </div>

                <div className="flex gap-2">
                  <Button onClick={() => setEditMode(true)}>Edit Profile</Button>
                  <Button variant="destructive" onClick={handleDelete}>
                    Delete Account
                  </Button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}