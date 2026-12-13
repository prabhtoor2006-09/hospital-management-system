
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import StaffDashboard from "./StaffDashboard";

describe("Staff Dashboard Component", () => {
  it("should display the staff dashboard", () => {
    render(
      <MemoryRouter>
        <StaffDashboard />
      </MemoryRouter>
    );

    expect(screen.getByText("Staff Dashboard")).toBeInTheDocument();

    expect(
      screen.getByText(
        "Welcome to the ÉLAN VIE Hospital Management System."
      )
    ).toBeInTheDocument();
  });

  it("should display all three dashboard sections", () => {
    render(
      <MemoryRouter>
        <StaffDashboard />
      </MemoryRouter>
    );

    expect(screen.getByText("Appointments")).toBeInTheDocument();
    expect(screen.getByText("Patient Records")).toBeInTheDocument();
    expect(screen.getByText("Room Bookings")).toBeInTheDocument();
  });

  it("should have the correct navigation links", () => {
    render(
      <MemoryRouter>
        <StaffDashboard />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("link", { name: "Manage Appointments" })
    ).toHaveAttribute("href", "/manage-appointments");

    expect(
      screen.getByRole("link", { name: "View Patient Records" })
    ).toHaveAttribute("href", "/patient-records");

    expect(
      screen.getByRole("link", { name: "View Room Bookings" })
    ).toHaveAttribute("href", "/room-book");
  });

  it("should navigate to the appointment management page", async () => {
    render(
      <MemoryRouter initialEntries={["/staff"]}>
        <Routes>
          <Route path="/staff" element={<StaffDashboard />} />
          <Route
            path="/manage-appointments"
            element={<h1>Manage Appointments Page</h1>}
          />
        </Routes>
      </MemoryRouter>
    );

    screen.getByRole("link", { name: "Manage Appointments" }).click();

    expect(
      await screen.findByText("Manage Appointments Page")
    ).toBeInTheDocument();
  });
});
