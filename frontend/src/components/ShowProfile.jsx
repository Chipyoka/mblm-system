import { useState, useEffect } from "react";
import { Save, Eye, EyeOff } from "lucide-react";

const ShowProfile = () => {
  const [user, setUser] = useState({
    fullName: "",
    email: "",
    branch: ""
  });
  
  const [password, setPassword] = useState({
    current: "",
    new: "",
    confirm: ""
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const [loading, setLoading] = useState(false);

  // Simulate fetching current user data
  useEffect(() => {
    const currentUser = {
      fullName: "John Doe",
      email: "john.doe@example.com",
      branch: "Downtown"
    };
    
    setUser(currentUser);
  }, []);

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
    
    // Simulate API call
    setTimeout(() => {
      console.log("Saving profile:", user);
      console.log("Password change attempt:", password);
      setLoading(false);
      // Reset password fields after attempt
      setPassword({ current: "", new: "", confirm: "" });
    }, 1000);
  };

  const branches = [
    "Downtown",
    "Uptown", 
    "Midtown",
    "Eastside",
    "Westside"
  ];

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
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4 text-blue-400">Personal Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={user.fullName}
                onChange={(e) => handleProfileChange("fullName", e.target.value)}
                className="w-full rounded-sm border border-gray-300 px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors duration-300"
                placeholder="Enter your full name"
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
              />
            </div>

            {/* Branch */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Branch
              </label>
              <select
                value={user.branch}
                onChange={(e) => handleProfileChange("branch", e.target.value)}
                className="w-full rounded-sm border border-gray-300 px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors duration-300 bg-white"
              >
                <option value="">Select a branch</option>
                {branches.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Password Update Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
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
                  value={password.current}
                  onChange={(e) => handlePasswordChange("current", e.target.value)}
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
                  value={password.new}
                  onChange={(e) => handlePasswordChange("new", e.target.value)}
                  className="w-full rounded-sm border border-gray-300 px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors duration-300 pr-12"
                  placeholder="Enter new password"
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
                  value={password.confirm}
                  onChange={(e) => handlePasswordChange("confirm", e.target.value)}
                  className="w-full rounded-sm border border-gray-300 px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors duration-300 pr-12"
                  placeholder="Confirm new password"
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