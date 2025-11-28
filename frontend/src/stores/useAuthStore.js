import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      // Login: receive user object + jwt from API
      login: (user, token) =>
        set({
          user,
          token,
          isAuthenticated: true,
        }),

      // Logout: clear data
      logout: () =>
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        }),

      // For updating user profile without killing session
      updateUser: (updatedUser) =>
        set((state) => ({
          user: { ...state.user, ...updatedUser },
        })),
    }),
    {
      name: 'auth-storage', // localStorage key
      getStorage: () => localStorage,
    }
  )
);

export default useAuthStore;
