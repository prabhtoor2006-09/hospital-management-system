
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from "vitest";

import {
  render,
  screen,
  fireEvent,
  waitFor
} from "@testing-library/react";

import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";

import { updateBooking } from "../api/bookingApi";
import Data from "./Data";
import bookingsReducer from "../redux/bookingsSlice";

vi.mock("../api/bookingApi", () => ({
  getBookings: vi.fn(),
  createBooking: vi.fn(),
  updateBooking: vi.fn()
}));

function renderData(bookings = []) {
  const store = configureStore({
    reducer: {
      bookings: bookingsReducer
    },
    preloadedState: {
      bookings: {
        bookings,
        loading: false,
        error: null
      }
    }
  });

  render(
    <Provider store={store}>
      <Data />
    </Provider>
  );

  return store;
}

describe("My Bookings Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should display the empty message when there are no bookings", () => {
    renderData();

    expect(screen.getByText("My Bookings")).toBeInTheDocument();
    expect(screen.getByText("No Bookings Yet")).toBeInTheDocument();

    expect(
      screen.getByText(/You haven't made any bookings yet/)
    ).toBeInTheDocument();
  });

  it("should display doctor appointment details", () => {
    renderData([
      {
        id: 1,
        type: "Appointment",
        doctor: "Dr. Sarah Sharma",
        patientName: "John Smith",
        department: "Cardiology",
        date: "2030-05-20",
        time: "10:00 AM",
        price: 500,
        status: "Confirmed"
      }
    ]);

    expect(screen.getByText("Dr. Sarah Sharma")).toBeInTheDocument();
    expect(screen.getByText("John Smith")).toBeInTheDocument();
    expect(screen.getByText("Cardiology")).toBeInTheDocument();
    expect(screen.getByText("₹500")).toBeInTheDocument();
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
  });

  it("should display room booking details", () => {
    renderData([
      {
        id: 2,
        type: "Room",
        room: "Private Room",
        patientName: "John Smith",
        date: "2030-05-20",
        days: 3,
        price: 4000,
        total: 12000,
        status: "Confirmed"
      }
    ]);

    expect(screen.getByText("Private Room")).toBeInTheDocument();
    expect(screen.getByText("John Smith")).toBeInTheDocument();
    expect(screen.getByText("3 Day(s)")).toBeInTheDocument();
    expect(screen.getByText("₹4,000 / day")).toBeInTheDocument();
    expect(screen.getByText("₹12,000")).toBeInTheDocument();
  });

  it("should cancel a booking when the user confirms", async () => {
    const booking = {
      id: 1,
      type: "Appointment",
      doctor: "Dr. Sarah Sharma",
      patientName: "John Smith",
      status: "Confirmed"
    };

    const store = renderData([booking]);

    vi.spyOn(window, "confirm").mockReturnValue(true);

    updateBooking.mockResolvedValue({
      ...booking,
      status: "Cancelled"
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: "Cancel Booking"
      })
    );

    await waitFor(() => {
      expect(updateBooking).toHaveBeenCalledWith(1, "Cancelled");
    });

    await waitFor(() => {
      expect(
        store.getState().bookings.bookings[0].status
      ).toBe("Cancelled");
    });

    expect(
      screen.getByText("Booking Cancelled")
    ).toBeInTheDocument();
  });

  it("should not cancel a booking when the user rejects confirmation", () => {
    const store = renderData([
      {
        id: 1,
        type: "Appointment",
        doctor: "Dr. Sarah Sharma",
        patientName: "John Smith",
        status: "Confirmed"
      }
    ]);

    vi.spyOn(window, "confirm").mockReturnValue(false);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Cancel Booking"
      })
    );

    expect(updateBooking).not.toHaveBeenCalled();

    expect(
      store.getState().bookings.bookings[0].status
    ).toBe("Confirmed");

    expect(
      screen.getByRole("button", {
        name: "Cancel Booking"
      })
    ).toBeInTheDocument();
  });
});
