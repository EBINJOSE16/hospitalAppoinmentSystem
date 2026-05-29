import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  doctors: [],
  appointments: [], // ✅ ADD APPOINTMENTS
};

const doctorSlice = createSlice({
  name: "doctor",

  initialState,

  reducers: {

    // ✅ DOCTORS
    setDoctors: (state, action) => {
      state.doctors = action.payload;
    },

    addDoctor: (state, action) => {
      state.doctors.push(action.payload);
    },

    removeDoctor: (state, action) => {
      state.doctors = state.doctors.filter(
        (doc) => doc._id !== action.payload
      );
    },

    // ✅ APPOINTMENTS
    addAppointment: (state, action) => {
      state.appointments.push(action.payload);
    },

    removeAppointment: (state, action) => {
      state.appointments = state.appointments.filter(
        (appointment) =>
          appointment._id !== action.payload
      );
    },

  },
});

export const {
  setDoctors,
  addDoctor,
  removeDoctor,
  addAppointment,
  removeAppointment,
} = doctorSlice.actions;

export default doctorSlice.reducer;