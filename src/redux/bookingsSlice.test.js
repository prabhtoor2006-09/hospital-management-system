
import { describe, it, expect } from "vitest";

import bookingsReducer, {
  addBooking,
  cancelBooking,
  updateBookingStatus
} from "./bookingsSlice";

describe("Bookings Redux Slice", () => {
  it("should add a new booking with Confirmed status", () => {
    const initialState = {
      bookings: []
    };

    const booking = {
      id: 1,
      name: "John",
      department: "Cardiology"
    };

    const newState = bookingsReducer(
      initialState,
      addBooking(booking)
    );

    expect(newState.bookings).toHaveLength(1);
    expect(newState.bookings[0].name).toBe("John");
    expect(newState.bookings[0].status).toBe("Confirmed");
  });

  it("should cancel an existing booking", () => {
    const initialState = {
      bookings: [
        {
          id: 1,
          name: "John",
          status: "Confirmed"
        }
      ]
    };

    const newState = bookingsReducer(
      initialState,
      cancelBooking(1)
    );

    expect(newState.bookings[0].status).toBe("Cancelled");
  });

  it("should update the booking status", () => {
    const initialState = {
      bookings: [
        {
          id: 1,
          name: "John",
          status: "Confirmed"
        }
      ]
    };

    const newState = bookingsReducer(
      initialState,
      updateBookingStatus({
        id: 1,
        status: "Completed"
      })
    );

    expect(newState.bookings[0].status).toBe("Completed");
  });

  it("should not change anything for an invalid booking ID", () => {
    const initialState = {
      bookings: [
        {
          id: 1,
          name: "John",
          status: "Confirmed"
        }
      ]
    };

    const newState = bookingsReducer(
      initialState,
      cancelBooking(999)
    );

    expect(newState.bookings[0].status).toBe("Confirmed");
  });
});
