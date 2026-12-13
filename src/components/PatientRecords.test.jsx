
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";

import PatientRecords from "./PatientRecords";
import bookingsReducer from "../redux/bookingsSlice";

function renderPatientRecords(bookings = []) {
  const store = configureStore({
    reducer: {
      bookings: bookingsReducer
    },
    preloadedState: {
      bookings: { bookings }
    }
  });

  render(
    <Provider store={store}>
      <PatientRecords />
    </Provider>
  );

  return store;
}

describe("Patient Records Component", () => {
  it("should display the patient records page", () => {
    renderPatientRecords();

    expect(screen.getByText("Patient Records")).toBeInTheDocument();
    expect(screen.getByText("Total Active Bookings")).toBeInTheDocument();
    expect(screen.getByText("Active Appointments")).toBeInTheDocument();
    expect(screen.getByText("Active Room Bookings")).toBeInTheDocument();
  });

  it("should display the correct booking counts", () => {
    renderPatientRecords([
      {
        id: 1,
        type: "Appointment",
        patientName: "John Smith",
        status: "Confirmed"
      },
      {
        id: 2,
        type: "Room",
        patientName: "Mary Jones",
        status: "Confirmed"
      },
      {
        id: 3,
        type: "Appointment",
        patientName: "Alex Brown",
        status: "Cancelled"
      }
    ]);

    expect(
      screen.getByText("2", { selector: "h3" })
    ).toBeInTheDocument();

    expect(
      screen.getAllByText("1", { selector: "h3" })
    ).toHaveLength(2);
  });

  it("should display patient booking details", () => {
    renderPatientRecords([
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

  it("should search patients by name", () => {
    renderPatientRecords([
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

    const searchInput = screen.getByPlaceholderText(
      "Search by patient name..."
    );

    fireEvent.change(searchInput, {
      target: { value: "John" }
    });

    expect(screen.getByText("John Smith")).toBeInTheDocument();
    expect(screen.queryByText("Mary Jones")).not.toBeInTheDocument();
  });

  it("should show cancelled records in patient history", () => {
    renderPatientRecords([
      {
        id: 1,
        type: "Appointment",
        patientName: "John Smith",
        doctor: "Dr. Sarah Sharma",
        status: "Cancelled"
      }
    ]);

    expect(screen.getByText("John Smith")).toBeInTheDocument();
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
  });
});
