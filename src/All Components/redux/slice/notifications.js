import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    data: null,
    isLoaded: false,
};

const notifications = createSlice({
    name: "notification",
    initialState,
    reducers: {
        setNotification: (state, action) => {
            state.data = action.payload;
            state.isLoaded = true;
        },
    },
});

export const { setNotification } = notifications.actions;
export default notifications.reducer;
