import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  role: ['Employee'],
  selectedRole: "",
};

const roles = createSlice({
  name: "role",
  initialState,
  reducers: {
    setRole: (state, action) => { //"state" hold the current data 
      const {role} = action.payload
      state.role = role;
    },
    setSelectedRole: (state, action) => {
      const {selectedRole} = action.payload
      state.selectedRole = selectedRole;
    }
  },

});

export const { setRole, setSelectedRole } = roles.actions;
export default roles.reducer;