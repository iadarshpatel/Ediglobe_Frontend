import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    data: [],
    isLoaded: false,
};

const allEmployeeSlice = createSlice({
    name: "allEmployees",
    initialState,
    reducers: {
        setAllSelectedEmployee: (state, action) => {
            state.data = action.payload;
            state.isLoaded = true;
        }
    }
})

export const { setAllSelectedEmployee } = allEmployeeSlice.actions;
export default allEmployeeSlice.reducer;