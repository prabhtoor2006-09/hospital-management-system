
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
  getBookings,
  createBooking,
  updateBooking
} from "../api/bookingApi";

// Load saved bookings from localStorage
function getSavedBookings() {
  try {
    const saved = localStorage.getItem("bookings");
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Unable to load bookings:", error);
    return [];
  }
}

// GET: Fetch bookings from REST API
export const fetchBookings = createAsyncThunk(
  "bookings/fetchBookings",
  async () => {
    return await getBookings();
  }
);

// POST: Create a new booking
export const addBookingAsync = createAsyncThunk(
  "bookings/addBookingAsync",
  async (booking) => {
    return await createBooking(booking);
  }
);

// PATCH: Cancel a booking
export const cancelBookingAsync = createAsyncThunk(
  "bookings/cancelBookingAsync",
  async (id) => {
    return await updateBooking(id, "Cancelled");
  }
);

// PATCH: Update booking status
export const updateBookingStatusAsync = createAsyncThunk(
  "bookings/updateBookingStatusAsync",
  async ({ id, status }) => {
    return await updateBooking(id, status);
  }
);

const initialState = {
  bookings: getSavedBookings(),
  loading: false,
  error: null
};

const bookingsSlice = createSlice({
  name: "bookings",
  initialState,

  reducers: {
    // Existing synchronous action
    addBooking: (state, action) => {
      state.bookings.push({
        status: "Confirmed",
        ...action.payload
      });
    },

    // Existing synchronous action
    cancelBooking: (state, action) => {
      const booking = state.bookings.find(
        (item) => item.id === action.payload
      );

      if (booking) {
        booking.status = "Cancelled";
      }
    },

    // Existing synchronous action
    updateBookingStatus: (state, action) => {
      const { id, status } = action.payload;

      const booking = state.bookings.find(
        (item) => item.id === id
      );

      if (booking) {
        booking.status = status;
      }
    },

    clearBookingError: (state) => {
      state.error = null;
    }
  },

  extraReducers: (builder) => {
    builder
      // Fetch bookings
      .addCase(fetchBookings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload;
      })
      .addCase(fetchBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // Add booking
      .addCase(addBookingAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addBookingAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings.push(action.payload);
      })
      .addCase(addBookingAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // Cancel booking
      .addCase(cancelBookingAsync.fulfilled, (state, action) => {
        const updatedBooking = action.payload;

        const index = state.bookings.findIndex(
          (item) => item.id === updatedBooking.id
        );

        if (index !== -1) {
          state.bookings[index] = updatedBooking;
        }
      })
      .addCase(cancelBookingAsync.rejected, (state, action) => {
        state.error = action.error.message;
      })

      // Update booking status
      .addCase(updateBookingStatusAsync.fulfilled, (state, action) => {
        const updatedBooking = action.payload;

        const index = state.bookings.findIndex(
          (item) => item.id === updatedBooking.id
        );

        if (index !== -1) {
          state.bookings[index] = updatedBooking;
        }
      })
      .addCase(updateBookingStatusAsync.rejected, (state, action) => {
        state.error = action.error.message;
      });
  }
});

export const {
  addBooking,
  cancelBooking,
  updateBookingStatus,
  clearBookingError
} = bookingsSlice.actions;

export default bookingsSlice.reducer;
