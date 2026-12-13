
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
import { MemoryRouter, Routes, Route } from "react-router-dom";

import { createBooking } from "../api/bookingApi";
import RoomBook from "./RoomBook";
import bookingsReducer from "../redux/bookingsSlice";

vi.mock("../api/bookingApi", () => ({
  getBookings: vi.fn(),
  createBooking: vi.fn(),
  updateBooking: vi.fn()
}));

function renderRoomBook() {
  const store = configureStore({
    reducer: {
      bookings: bookingsReducer
    },
    preloadedState: {
      bookings: {
        bookings: [],
        loading: false,
        error: null
      }
    }
  });

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/room-book"]}>
        <Routes>
          <Route path="/room-book" element={<RoomBook />} />
          <Route path="/bookings" element={<h1>My Bookings</h1>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

  return store;
}

describe("Room Booking Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.spyOn(window, "alert").mockImplementation(() => {});

    createBooking.mockImplementation(async (booking) => booking);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should display the room booking page", () => {
    renderRoomBook();

    expect(
      screen.getByText("Book a Hospital Room")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Room Admission Details")
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Select Room Type *")
    ).toBeInTheDocument();
  });

  it("should calculate the total price for a selected room", () => {
    renderRoomBook();

    fireEvent.change(
      screen.getByLabelText("Select Room Type *"),
      { target: { value: "private" } }
    );

    fireEvent.change(
      screen.getByLabelText("Number of Days *"),
      { target: { value: "3" } }
    );

    expect(
      screen.getAllByText("Private Room").length
    ).toBeGreaterThan(0);

    expect(
      screen.getByText("₹4,000")
    ).toBeInTheDocument();

    expect(
      screen.getByText("₹12,000")
    ).toBeInTheDocument();
  });

  it("should save a room booking successfully", async () => {
    const store = renderRoomBook();

    fireEvent.change(
      screen.getByLabelText("Patient Name *"),
      { target: { value: "John Smith" } }
    );

    fireEvent.change(
      screen.getByLabelText("Select Room Type *"),
      { target: { value: "private" } }
    );

    fireEvent.change(
      screen.getByLabelText("Admission Date *"),
      { target: { value: "2030-05-20" } }
    );

    fireEvent.change(
      screen.getByLabelText("Number of Days *"),
      { target: { value: "3" } }
    );

    fireEvent.change(
      screen.getByLabelText("Contact Number *"),
      { target: { value: "9876543210" } }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Confirm Room Booking"
      })
    );

    await waitFor(() => {
      expect(createBooking).toHaveBeenCalledTimes(1);
    });

    await waitFor(() => {
      const bookings = store.getState().bookings.bookings;

      expect(bookings).toHaveLength(1);

      expect(bookings[0]).toMatchObject({
        type: "Room",
        patientName: "John Smith",
        room: "Private Room",
        days: 3,
        price: 4000,
        total: 12000,
        contact: "9876543210",
        status: "Confirmed"
      });
    });

    expect(
      screen.getByText("My Bookings")
    ).toBeInTheDocument();

    expect(window.alert).toHaveBeenCalledWith(
      "Room booked successfully!"
    );
  });
});
