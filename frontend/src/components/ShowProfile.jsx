import { useState, useEffect } from "react";
import { Save, Eye, EyeOff } from "lucide-react";
import { toast } from "react-toastify";
import useAuthStore from "../stores/useAuthStore";

const ShowProfile = () => {
  const [user, setUser] = useState({
    full_name: "",
    email: "",
    branch_id: ""
  });
  
  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [branches, setBranches] = useState([]);
  const { token, user: authUser, updateUser } = useAuthStore();

  // Fetch user data and branches on component mount
  useEffect(() => {
    fetchUserData();
    fetchBranches();
  }, []);

  const fetchUserData = async () => {
    setProfileLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Failed to fetch user data');
      }

      if (!result.success) {
        throw new Error(result.message || 'Failed to fetch user data');
      }

      const userData = result.data;
      setUser({
        full_name: userData.full_name || "",
        email: userData.email || "",
        branch_id: userData.branch_id?.toString() || ""
      });

    } catch (error) {
      console.error('Error fetching user data:', error);
      toast.error(error.message || 'Failed to load profile data');
    } finally {
      setProfileLoading(false);
    }
  };

  const fetchBranches = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/branches`);
      const result = await response.json();

      if (response.ok && result.success) {
        setBranches(result.data || []);
      } else {
        throw new Error(result.message || 'Failed to fetch branches');
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
      toast.error('Failed to load branches');
    }
  };

  const handleProfileChange = (field, value) => {
    setUser(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePasswordChange = (field, value) => {
    setPassword(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Update profile information
      const profileResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: user.full_name,
          email: user.email
        })
      });

      const profileResult = await profileResponse.json();

      if (!profileResponse.ok) {
        throw new Error(profileResult.error || profileResult.message || 'Failed to update profile');
      }

      if (!profileResult.success) {
        throw new Error(profileResult.message || 'Failed to update profile');
      }

      // Update user in auth store
      updateUser({
        full_name: user.full_name,
        email: user.email
      });

      toast.success('Profile updated successfully');

      // Change password if all password fields are filled
      if (password.currentPassword && password.newPassword && password.confirmPassword) {
        if (password.newPassword !== password.confirmPassword) {
          toast.error('New passwords do not match');
          return;
        }

        if (password.newPassword.length < 6) {
          toast.error('New password must be at least 6 characters long');
          return;
        }

        const passwordResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/change-password`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            currentPassword: password.currentPassword,
            newPassword: password.newPassword
          })
        });

        const passwordResult = await passwordResponse.json();

        if (!passwordResponse.ok) {
          throw new Error(passwordResult.error || passwordResult.message || 'Failed to change password');
        }

        if (!passwordResult.success) {
          throw new Error(passwordResult.message || 'Failed to change password');
        }

        toast.success('Password changed successfully');
        
        // Reset password fields
        setPassword({
          currentPassword: "",
          newPassword: "",
          confirmPassword: ""
        });
      }

    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (profileLoading) {
    return (
      <div className="text-gray-600">
        <div className="flex justify-center items-center py-12">
          <p className="text-sm text-gray-500">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="text-gray-600">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold mb-2">My Profile</h2>
          <p className="text-sm">Update your personal information and password</p>
        </div>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-8">
        {/* Personal Information Section */}
        <div className="bg-white rounded-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4 text-blue-400">Personal Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={user.full_name}
                onChange={(e) => handleProfileChange("full_name", e.target.value)}
                className="w-full rounded-sm border border-gray-300 px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors duration-300"
                placeholder="Enter your full name"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={user.email}
                onChange={(e) => handleProfileChange("email", e.target.value)}
                className="w-full rounded-sm border border-gray-300 px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors duration-300"
                placeholder="Enter your email address"
                required
              />
            </div>

            {/* Branch (Read-only) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Branch
              </label>
              <select
                value={user.branch_id}
                className="w-full rounded-sm border border-gray-300 px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors duration-300 bg-gray-100 cursor-not-allowed"
                disabled
              >
                <option value="">Select a branch</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name} - {branch.town_city}, {branch.province}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">Branch cannot be changed</p>
            </div>
          </div>
        </div>

        {/* Password Update Section */}
        <div className="bg-white rounded-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4 text-blue-400">Update Password</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Current Password */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Password
              </label>
              <div className="relative">
                <input
                  type={showPasswords.current ? "text" : "password"}
                  value={password.currentPassword}
                  onChange={(e) => handlePasswordChange("currentPassword", e.target.value)}
                  className="w-full rounded-sm border border-gray-300 px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors duration-300 pr-12"
                  placeholder="Enter current password"
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("current")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPasswords.current ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showPasswords.new ? "text" : "password"}
                  value={password.newPassword}
                  onChange={(e) => handlePasswordChange("newPassword", e.target.value)}
                  className="w-full rounded-sm border border-gray-300 px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors duration-300 pr-12"
                  placeholder="Enter new password"
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("new")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPasswords.new ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  type={showPasswords.confirm ? "text" : "password"}
                  value={password.confirmPassword}
                  onChange={(e) => handlePasswordChange("confirmPassword", e.target.value)}
                  className="w-full rounded-sm border border-gray-300 px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors duration-300 pr-12"
                  placeholder="Confirm new password"
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("confirm")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPasswords.confirm ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className={`rounded-sm bg-blue-400 text-white py-3 px-8 hover:bg-blue-500 transition-all duration-300 ease-in-out flex items-center gap-2 ${
              loading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            <Save size={20} />
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ShowProfile;