import { createSlice } from '@reduxjs/toolkit'
const userslice = createSlice({
    name: "userslice",
    initialState: {
        user: JSON.parse(localStorage.getItem('user') || "null"),   
        isAuthenticated: JSON.parse(localStorage.getItem('isAuthenticated')) || false
    },
    reducers: {
        userLogin: (state, action) => {
            state.user = action.payload;
            state.isAuthenticated = true;
            localStorage.setItem('user', JSON.stringify(state.user));
            localStorage.setItem('isAuthenticated', JSON.stringify(state.isAuthenticated));

        },
        userLogout: (state) => {
            state.user = null;
            state.isAuthenticated = false;

            localStorage.removeItem("user");
            localStorage.removeItem("isAuthenticated");

        },  
          updateuserrole: (state,action) => {
          const userIndex=state.users.findIndex((u)=>u.id ===action.payload.id);
            if(userIndex !==-1){
                state.users[userIndex].role=action.payload.role;
                localStorage.setItem("users",JSON.stringify(state.users));
            }
             if(state.user.id === action.payload.id){
                state.user.role=action.payload.role;
                localStorage.setItem("user",JSON.stringify(state.user));
            }
        },
                updateuserstatus: (state,action) => {
          const userIndex=state.users.findIndex((u)=>u.id ===action.payload);
            if(userIndex !==-1){
                state.users[userIndex].status =! state.users[userIndex].status;
                localStorage.setItem("users",JSON.stringify(state.users));
            }
             if(state.user.id === action.payload){
                state.user.status =! state.user.status;
                localStorage.setItem("user",JSON.stringify(state.user));
            }
        },
           deleteuser:(state,action)=>{
             const userIndex = state.users.findIndex((u) => u.id === action.payload);
        if(userIndex !==-1){
              state.users.splice(userIndex,1)
                localStorage.setItem("users",JSON.stringify(state.users));
        }
      }

    }
})

export const {userLogin, userLogout,updateuserrole,updateuserstatus,deleteuser } = userslice.actions;
export default userslice.reducer;