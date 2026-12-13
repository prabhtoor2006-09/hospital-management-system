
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
import Appointment from "./Appointment";
import bookingsReducer from "../redux/bookingsSlice";

vi.mock("../api/bookingApi", () => ({
  getBookings: vi.fn(),
  createBooking: vi.fn(),
  updateBooking: vi.fn()
}));

function renderAppointment() {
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
      <MemoryRouter initialEntries={["/appointment"]}>
        <Routes>
          <Route path="/appointment" element={<Appointment />} />
          <Route path="/bookings" element={<h1>My Bookings</h1>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

  return store;
}

describe("Appointment Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.spyOn(window, "alert").mockImplementation(() => {});

    createBooking.mockImplementation(async (booking) => booking);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should display the appointment page and departments", () => {
    renderAppointment();

    expect(
      screen.getByText("Book an Appointment")
    ).toBeInTheDocument();

    expect(screen.getByText("Cardiology")).toBeInTheDocument();
    expect(screen.getByText("Neurology")).toBeInTheDocument();
    expect(screen.getByText("Dental Care")).toBeInTheDocument();
  });

  it("should display doctors after selecting a department", () => {
    renderAppointment();

    const departmentCard = screen
      .getByText("Cardiology")
      .closest(".appointment-department");

    fireEvent.click(departmentCard);

    expect(
      screen.getAllByRole("heading", { name: "Cardiology" })
    ).toHaveLength(2);

    expect(
      screen.getByText("Dr. Sarah Sharma")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Dr. Rahul Mehta")
    ).toBeInTheDocument();
  });

  it("should book an appointment successfully", async () => {
    const store = renderAppointment();

    const departmentCard = screen
      .getByText("Cardiology")
      .closest(".appointment-department");

    fireEvent.click(departmentCard);

    const doctorCard = screen
      .getByText("Dr. Sarah Sharma")
      .closest(".doctor-card");

    fireEvent.click(
      doctorCard.querySelector("button")
    );

    fireEvent.change(
      screen.getByLabelText("Patient Name *"),
      { target: { value: "John Smith" } }
    );

    fireEvent.change(
      screen.getByLabelText("Appointment Date *"),
      { target: { value: "2030-05-20" } }
    );

    fireEvent.change(
      screen.getByLabelText("Appointment Time *"),
      { target: { value: "10:00" } }
    );

    fireEvent.change(
      screen.getByLabelText("Reason for Visit"),
      { target: { value: "Regular checkup" } }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Confirm Appointment"
      })
    );

    await waitFor(() => {
      expect(createBooking).toHaveBeenCalledTimes(1);
    });

    await waitFor(() => {
      const bookings = store.getState().bookings.bookings;

      expect(bookings).toHaveLength(1);

      expect(bookings[0]).toMatchObject({
        type: "Appointment",
        patientName: "John Smith",
        doctor: "Dr. Sarah Sharma",
        department: "Cardiology",
        date: "2030-05-20",
        time: "10:00",
        reason: "Regular checkup",
        price: 1200,
        status: "Confirmed"
      });
    });

    expect(
      screen.getByText("My Bookings")
    ).toBeInTheDocument();
  });
});
