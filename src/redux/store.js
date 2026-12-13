
import { configureStore } from "@reduxjs/toolkit";
import bookingsReducer from "./bookingsSlice";

export const store = configureStore({
  reducer: {
    bookings: bookingsReducer
  }
});

// Save bookings to localStorage whenever Redux state changes
store.subscribe(() => {
  try {
    const bookings = store.getState().bookings.bookings;

    localStorage.setItem("bookings", JSON.stringify(bookings));
  } catch (error) {
    console.error("Unable to save bookings:", error);
  }
});
