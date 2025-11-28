import { useState } from "react";
import Modal from './modals/Modal';
import AddBranch from './modals/AddBranch';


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

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);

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
    <div className="my-6">
          <div className="flex items-center gap-4">
         
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="rounded-sm cursor-pointer w-full md:w-auto bg-blue-400 text-white py-3 px-6 hover:bg-blue-500 transition-all duration-300 ease-in-out"
              >
                + Add New Branch
              </button>
        </div>
        <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Add Branch"
            size="xl"
          >
              <AddBranch />
          </Modal>
  
    </div>
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      
        {/* Table Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">User Management</h3>
            <p className="text-sm text-gray-600 mt-1">Manage user roles and admin privileges</p>
          </div>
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
                          className="px-2 py-1 rounded-sm text-xs bg-blue-100 text-blue-800 hover:bg-blue-200 transition-colors duration-200"
                        >
                          Make Staff
                        </button>
                      ) : (
                        !user.isAdmin && (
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
                        user.isAdmin ? (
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

        {/* Empty State */}
        {users.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-sm">No users found</p>
          </div>
        )}

        {/* Table Footer */}
        <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
          <p className="text-sm text-gray-600">
            Total <span className="font-medium">{users.length}</span> users
          </p>
        </div>
      </div>
    </>
  );
};

export default ShowUsers;