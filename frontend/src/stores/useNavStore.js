// stores/useNav.js
import { create } from "zustand";

const useNav = create((set) => ({
    activeItem: "home",       // current active nav item
    setActiveItem: (item) => set({ activeItem: item }),

    // Optional: if you want to track panel open/close globally
    isPanelOpen: true,
    togglePanel: () => set((state) => ({ isPanelOpen: !state.isPanelOpen })),
}));

export default useNav;
