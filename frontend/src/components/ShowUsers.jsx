import { useState, useEffect } from "react";
import { Search, X as CloseIcon } from "lucide-react";
import { toast } from "react-toastify";
import Modal from './modals/Modal';
import AddBranch from './modals/AddBranch';
import useAuthStore from "../stores/useAuthStore";

const ShowUsers = () => {
  const [users, setUsers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const { token, user: currentUser } = useAuthStore();

  // Fetch users and branches on component mount
  useEffect(() => {
    fetchUsers();
    fetchBranches();
  }, []);

  const fetchUsers = async (search = "") => {
    setLoading(true);
    try {
      const url = search 
        ? `${import.meta.env.VITE_BACKEND_URL}/api/admin/users?search=${encodeURIComponent(search)}`
        : `${import.meta.env.VITE_BACKEND_URL}/api/admin/users?page=1&limit=100`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Failed to fetch users');
      }

      if (!result.success) {
        throw new Error(result.message || 'Failed to fetch users');
      }

      const usersData = result.data || [];
      
      // Filter out the currently logged-in admin from the list
      const filteredUsersData = usersData.filter(user => user.id !== currentUser.id);
      
      setUsers(filteredUsersData);
      setFilteredUsers(filteredUsersData);

    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error(error.message || 'Failed to load users');
      setUsers([]);
      setFilteredUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchBranches = async () => {
    setBranchesLoading(true);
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
    } finally {
      setBranchesLoading(false);
    }
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      fetchUsers();
      return;
    }
    fetchUsers(searchQuery);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    fetchUsers();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleBranchAdded = () => {
    setIsBranchModalOpen(false);
    fetchBranches(); // Refresh branches list
  };

  // User management functions
  const makeStaff = async (userId) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role: "staff"
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Failed to update user');
      }

      if (!result.success) {
        throw new Error(result.message || 'Failed to update user');
      }

      toast.success('User promoted to staff successfully!');
      fetchUsers(searchQuery); // Refresh users

    } catch (error) {
      console.error('Error updating user:', error);
      toast.error(error.message || 'Failed to update user');
    }
  };

  const removeStaff = async (userId) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role: "user",
          is_admin: false
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Failed to update user');
      }

      if (!result.success) {
        throw new Error(result.message || 'Failed to update user');
      }

      toast.success('User role updated successfully!');
      fetchUsers(searchQuery); // Refresh users

    } catch (error) {
      console.error('Error updating user:', error);
      toast.error(error.message || 'Failed to update user');
    }
  };

  const makeAdmin = async (userId) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/users/${userId}/promote`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role: "staff",
          is_admin: true
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Failed to promote user');
      }

      if (!result.success) {
        throw new Error(result.message || 'Failed to promote user');
      }

      toast.success('User promoted to admin successfully!');
      fetchUsers(searchQuery); // Refresh users

    } catch (error) {
      console.error('Error promoting user:', error);
      toast.error(error.message || 'Failed to promote user');
    }
  };

  const removeAdmin = async (userId) => {
    // Prevent removing yourself as admin
    if (userId === currentUser.id) {
      toast.error("You cannot remove your own admin privileges!");
      return;
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          is_admin: false
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Failed to update user');
      }

      if (!result.success) {
        throw new Error(result.message || 'Failed to update user');
      }

      toast.success('Admin privileges removed successfully!');
      fetchUsers(searchQuery); // Refresh users

    } catch (error) {
      console.error('Error updating user:', error);
      toast.error(error.message || 'Failed to update user');
    }
  };

  const deleteBranch = async (branchId) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/branches/${branchId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Failed to delete branch');
      }

      if (!result.success) {
        throw new Error(result.message || 'Failed to delete branch');
      }

      toast.success('Branch deleted successfully!');
      fetchBranches(); // Refresh branches

    } catch (error) {
      console.error('Error deleting branch:', error);
      toast.error(error.message || 'Failed to delete branch');
    }
  };

  // Sort users: admins first, then staff, then regular users
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (a.is_admin && !b.is_admin) return -1;
    if (!a.is_admin && b.is_admin) return 1;
    if (a.role === "staff" && b.role === "user") return -1;
    if (a.role === "user" && b.role === "staff") return 1;
    return 0;
  });

  const getRoleBadge = (role, isAdmin) => {
    if (isAdmin) {
      return (
        <span className="px-2 py-1 rounded-sm text-xs font-medium bg-purple-100 text-purple-800">
          Admin
        </span>
      );
    }
    
    if (role === "staff") {
      return (
        <span className="px-2 py-1 rounded-sm text-xs font-medium bg-blue-100 text-blue-800">
          Staff
        </span>
      );
    }
    
    return (
      <span className="px-2 py-1 rounded-sm text-xs font-medium bg-gray-100 text-gray-800">
        User
      </span>
    );
  };

  const getAdminBadge = (isAdmin) => {
    return isAdmin ? (
      <span className="px-2 py-1 rounded-sm text-xs font-medium bg-green-100 text-green-800">
        Yes
      </span>
    ) : (
      <span className="px-2 py-1 rounded-sm text-xs font-medium bg-gray-100 text-gray-800">
        No
      </span>
    );
  };

  return (
    <>
      {/* Branches Management Section */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Branches Management</h3>
            <p className="text-sm text-gray-600 mt-1">Manage library branches</p>
          </div>
          <button
            type="button"
            onClick={() => setIsBranchModalOpen(true)}
            className="rounded-sm cursor-pointer bg-blue-400 text-white py-2 px-4 hover:bg-blue-500 transition-all duration-300 ease-in-out"
          >
            + Add New Branch
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full capitalize">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Town/City
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Province
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {branches.map((branch) => (
                <tr key={branch.id} className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {branch.id}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {branch.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {branch.town_city}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {branch.province}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => deleteBranch(branch.id)}
                      className="px-2 py-1 rounded-sm text-xs bg-red-100 text-red-800 hover:bg-red-200 transition-colors duration-200"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {branches.length === 0 && !branchesLoading && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-sm">No branches found</p>
          </div>
        )}

        <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
          <p className="text-sm text-gray-600">
            Total <span className="font-medium">{branches.length}</span> branches
          </p>
        </div>
      </div>

      {/* Users Management Section */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">User Management</h3>
              <p className="text-sm text-gray-600 mt-1">
                Manage user roles and admin privileges 
                <span className="text-blue-400 ml-2">(You are viewing as admin)</span>
              </p>
            </div>
            
            <div className="flex gap-2 items-center w-full md:w-auto">
              <div className="rounded-sm flex items-center border bg-white border-gray-300 py-2 px-4 focus-within:border-blue-400">
                <Search className="w-4 h-4 text-gray-500 mr-2" />
                <input
                  type="search"
                  placeholder="Search users..."
                  className="outline-none w-full bg-transparent text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={handleKeyPress}
                />
              </div>
              <button
                onClick={handleSearch}
                className="rounded-sm cursor-pointer bg-blue-400 text-white py-2 px-4 hover:bg-blue-500 transition-all duration-300 ease-in-out"
              >
                Search
              </button>
              {searchQuery && (
                <button
                  onClick={handleClearSearch}
                  className="rounded-sm cursor-pointer bg-gray-300 text-gray-700 py-2 px-4 hover:bg-gray-400 transition-all duration-300 ease-in-out flex items-center gap-1"
                >
                  <X as={CloseIcon} size={14} />
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Is Admin
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {user.id}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {user.full_name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {user.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getRoleBadge(user.role, user.is_admin)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getAdminBadge(user.is_admin)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-1">
                      {/* Make/Remove Staff Buttons */}
                      {user.role === "user" ? (
                        <button
                          onClick={() => makeStaff(user.id)}
                          className="px-2 py-1 rounded-sm text-xs bg-blue-100 text-blue-800 hover:bg-blue-200 transition-colors duration-200"
                        >
                          Make Staff
                        </button>
                      ) : (
                        !user.is_admin && (
                          <button
                            onClick={() => removeStaff(user.id)}
                            className="px-2 py-1 rounded-sm text-xs bg-red-100 text-red-800 hover:bg-red-200 transition-colors duration-200"
                          >
                            Remove Staff
                          </button>
                        )
                      )}

                      {/* Make/Remove Admin Buttons */}
                      {user.role === "staff" && (
                        user.is_admin ? (
                          <button
                            onClick={() => removeAdmin(user.id)}
                            className="px-2 py-1 rounded-sm text-xs bg-orange-100 text-orange-800 hover:bg-orange-200 transition-colors duration-200"
                          >
                            Remove Admin
                          </button>
                        ) : (
                          <button
                            onClick={() => makeAdmin(user.id)}
                            className="px-2 py-1 rounded-sm text-xs bg-purple-100 text-purple-800 hover:bg-purple-200 transition-colors duration-200"
                          >
                            Make Admin
                          </button>
                        )
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {loading && (
          <div className="text-center py-12">
            <p className="text-sm text-gray-500">Loading users...</p>
          </div>
        )}

        {!loading && sortedUsers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-sm">
              {searchQuery ? 'No users found matching your search.' : 'No users found.'}
            </p>
          </div>
        )}

        <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
          <p className="text-sm text-gray-600">
            Total <span className="font-medium">{sortedUsers.length}</span> users
          </p>
        </div>
      </div>

      {/* Modals */}
      <Modal
        isOpen={isBranchModalOpen}
        onClose={() => setIsBranchModalOpen(false)}
        title="Add Branch"
        size="xl"
      >
        <AddBranch onBranchAdded={handleBranchAdded} />
      </Modal>
    </>
  );
};

export default ShowUsers;