import { useState } from "react";
import { Shield, User, UserCheck, UserX, Crown, Users } from "lucide-react";

const ShowUsers = () => {
  const [users, setUsers] = useState([
    {
      id: 1,
      name: "John Doe",
      email: "john.doe@example.com",
      role: "staff",
      isAdmin: true
    },
    {
      id: 2,
      name: "Jane Smith",
      email: "jane.smith@example.com",
      role: "staff",
      isAdmin: false
    },
    {
      id: 3,
      name: "Mike Johnson",
      email: "mike.johnson@example.com",
      role: "user",
      isAdmin: false
    },
    {
      id: 4,
      name: "Sarah Wilson",
      email: "sarah.wilson@example.com",
      role: "staff",
      isAdmin: false
    },
    {
      id: 5,
      name: "David Brown",
      email: "david.brown@example.com",
      role: "user",
      isAdmin: false
    },
    {
      id: 6,
      name: "Emily Davis",
      email: "emily.davis@example.com",
      role: "staff",
      isAdmin: true
    },
    {
      id: 7,
      name: "Chris Lee",
      email: "chris.lee@example.com",
      role: "user",
      isAdmin: false
    },
    {
      id: 8,
      name: "Amanda Taylor",
      email: "amanda.taylor@example.com",
      role: "user",
      isAdmin: false
    }
  ]);

  // Sort users: admins first, then staff, then regular users
  const sortedUsers = [...users].sort((a, b) => {
    if (a.isAdmin && !b.isAdmin) return -1;
    if (!a.isAdmin && b.isAdmin) return 1;
    if (a.role === "staff" && b.role === "user") return -1;
    if (a.role === "user" && b.role === "staff") return 1;
    return 0;
  });

  const makeStaff = (userId) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, role: "staff" } : user
    ));
  };

  const removeStaff = (userId) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, role: "user", isAdmin: false } : user
    ));
  };

  const makeAdmin = (userId) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, isAdmin: true } : user
    ));
  };

  const removeAdmin = (userId) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, isAdmin: false } : user
    ));
  };

  const getRoleBadge = (role, isAdmin) => {
    if (isAdmin) {
      return (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 flex items-center gap-1 w-fit">
          <Crown className="w-3 h-3" />
          Admin
        </span>
      );
    }
    
    if (role === "staff") {
      return (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 flex items-center gap-1 w-fit">
          <UserCheck className="w-3 h-3" />
          Staff
        </span>
      );
    }
    
    return (
      <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100  flex items-center gap-1 w-fit">
        <User className="w-3 h-3" />
        User
      </span>
    );
  };

  const getAdminBadge = (isAdmin) => {
    return isAdmin ? (
      <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
        Yes
      </span>
    ) : (
      <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 ">
        No
      </span>
    );
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden text-gray-400">
      {/* Table Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-600 ">User Management</h3>
        </div>
        <p className="text-sm  mt-1">Manage user roles and admin privileges</p>
      </div>

      {/* Table */}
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
                  {user.name}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {user.email}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getRoleBadge(user.role, user.isAdmin)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getAdminBadge(user.isAdmin)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex gap-1">
                    {/* Make/Remove Staff Buttons */}
                    {user.role === "user" ? (
                      <button
                        onClick={() => makeStaff(user.id)}
                        className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors duration-200"
                        title="Make Staff"
                      >
                        <UserCheck className="w-4 h-4" />
                      </button>
                    ) : (
                      !user.isAdmin && (
                        <button
                          onClick={() => removeStaff(user.id)}
                          className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors duration-200"
                          title="Remove Staff"
                        >
                          <UserX className="w-4 h-4" />
                        </button>
                      )
                    )}

                    {/* Make/Remove Admin Buttons */}
                    {user.role === "staff" && (
                      user.isAdmin ? (
                        <button
                          onClick={() => removeAdmin(user.id)}
                          className="p-1 text-orange-600 hover:text-orange-800 hover:bg-orange-50 rounded transition-colors duration-200"
                          title="Remove Admin"
                        >
                          <Shield className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => makeAdmin(user.id)}
                          className="p-1 text-purple-600 hover:text-purple-800 hover:bg-purple-50 rounded transition-colors duration-200"
                          title="Make Admin"
                        >
                          <Crown className="w-4 h-4" />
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

      {/* Empty State */}
      {users.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-sm">No users found</p>
        </div>
      )}

      {/* Table Footer */}
      <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-600">
            Total <span className="font-medium">{users.length}</span> users
          </p>
          <div className="flex gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Crown className="w-3 h-3 text-purple-500" />
              <span>Admin</span>
            </div>
            <div className="flex items-center gap-1">
              <UserCheck className="w-3 h-3 text-blue-500" />
              <span>Staff</span>
            </div>
            <div className="flex items-center gap-1">
              <User className="w-3 h-3 text-gray-500" />
              <span>User</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShowUsers;