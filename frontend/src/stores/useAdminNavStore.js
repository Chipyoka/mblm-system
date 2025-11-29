import { create } from "zustand";
import { persist } from "zustand/middleware";

const useAdminNav = create(
    persist(
        (set) => ({
            activeItem: "home",
            setActiveItem: (item) => set({ activeItem: item }),

            isPanelOpen: true,
            togglePanel: () =>
                set((state) => ({ isPanelOpen: !state.isPanelOpen })),
        }),
        {
            name: "admin-nav-store", // key in localStorage
        }
    )
);

export default useAdminNav;
