import { configureStore } from "@reduxjs/toolkit";

import userReducer from "./userslice";
import doctorReducer from "./doctorslice";

const store = configureStore({
  reducer: {
    user: userReducer,
    doctorstate: doctorReducer,
  },
});

export default store;