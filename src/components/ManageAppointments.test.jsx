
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
import ManageAppointments from "./ManageAppointments";
import bookingsReducer from "../redux/bookingsSlice";

vi.mock("../api/bookingApi", () => ({
  getBookings: vi.fn(),
  createBooking: vi.fn(),
  updateBooking: vi.fn()
}));

function renderManageAppointments(bookings = []) {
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
      <ManageAppointments />
    </Provider>
  );

  return store;
}

describe("Manage Appointments Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should display the management page", () => {
    renderManageAppointments();

    expect(
      screen.getByText("Manage Appointments")
    ).toBeInTheDocument();

    expect(
      screen.getByText("View and manage hospital bookings.")
    ).toBeInTheDocument();
  });

  it("should show a message when there are no bookings", () => {
    renderManageAppointments();

    expect(
      screen.getByText("No bookings found")
    ).toBeInTheDocument();
  });

  it("should display appointment details", () => {
    renderManageAppointments([
      {
        id: 1,
        type: "Appointment",
        patientName: "John Smith",
        doctor: "Dr. Sarah Sharma",
        department: "Cardiology",
        date: "2030-05-20",
        time: "10:00 AM",
        status: "Confirmed"
      }
    ]);

    expect(screen.getByText("John Smith")).toBeInTheDocument();
    expect(screen.getByText("Dr. Sarah Sharma")).toBeInTheDocument();
    expect(screen.getByText("Cardiology")).toBeInTheDocument();
    expect(screen.getByText("10:00 AM")).toBeInTheDocument();
  });

  it("should search bookings by patient name", () => {
    renderManageAppointments([
      {
        id: 1,
        type: "Appointment",
        patientName: "John Smith",
        doctor: "Dr. Sarah Sharma",
        status: "Confirmed"
      },
      {
        id: 2,
        type: "Room",
        patientName: "Mary Jones",
        room: "Private Room",
        status: "Confirmed"
      }
    ]);

    fireEvent.change(
      screen.getByPlaceholderText("Search by patient name..."),
      { target: { value: "John" } }
    );

    expect(screen.getByText("John Smith")).toBeInTheDocument();
    expect(screen.queryByText("Mary Jones")).not.toBeInTheDocument();
  });

  it("should update a cancelled booking to Confirmed", async () => {
    const booking = {
      id: 1,
      type: "Appointment",
      patientName: "John Smith",
      doctor: "Dr. Sarah Sharma",
      status: "Cancelled"
    };

    const store = renderManageAppointments([booking]);

    updateBooking.mockResolvedValue({
      ...booking,
      status: "Confirmed"
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Confirm" })
    );

    await waitFor(() => {
      expect(updateBooking).toHaveBeenCalledWith(1, "Confirmed");
    });

    await waitFor(() => {
      expect(
        store.getState().bookings.bookings[0].status
      ).toBe("Confirmed");
    });
  });

  it("should cancel a confirmed booking", async () => {
    const booking = {
      id: 1,
      type: "Appointment",
      patientName: "John Smith",
      doctor: "Dr. Sarah Sharma",
      status: "Confirmed"
    };

    const store = renderManageAppointments([booking]);

    updateBooking.mockResolvedValue({
      ...booking,
      status: "Cancelled"
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Cancel" })
    );

    await waitFor(() => {
      expect(updateBooking).toHaveBeenCalledWith(1, "Cancelled");
    });

    await waitFor(() => {
      expect(
        store.getState().bookings.bookings[0].status
      ).toBe("Cancelled");
    });
  });
});
