import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    data: null,
    isLoaded: false,
};

const leadgenfromlp = createSlice({
    name: "leadGen",
    initialState,
    reducers: {
        setLeadGen: (state, action) => {
            state.data = action.payload;
            state.isLoaded = true;
        },
    },
});

export const { setLeadGen } = leadgenfromlp.actions;
export default leadgenfromlp.reducer;
