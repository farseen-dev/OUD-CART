import { createSlice } from "@reduxjs/toolkit";

const uiSlice = createSlice({
  name: "ui",
  initialState: {
    globalSearch: "",
    mobileNavOpen: false,
  },
  reducers: {
    setGlobalSearch(state, action) {
      state.globalSearch = action.payload;
    },
    toggleMobileNav(state) {
      state.mobileNavOpen = !state.mobileNavOpen;
    },
    closeMobileNav(state) {
      state.mobileNavOpen = false;
    },
  },
});

export const { setGlobalSearch, toggleMobileNav, closeMobileNav } = uiSlice.actions;
export default uiSlice.reducer;
