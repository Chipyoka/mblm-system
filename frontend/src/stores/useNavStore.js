// stores/useNav.js
import { create } from "zustand";
import { persist } from "zustand/middleware";

const useNav = create(
    persist(
        (set) => ({
            activeItem: "home",
            setActiveItem: (item) => set({ activeItem: item }),

            isPanelOpen: true,
            togglePanel: () =>
                set((state) => ({ isPanelOpen: !state.isPanelOpen })),
        }),
        {
            name: "nav-store", // storage namespace
        }
    )
);

export default useNav;
