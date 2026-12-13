
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import Login from "./Login";
import { AuthProvider } from "../context/AuthContext.jsx";

function LocationDisplay() {
  const location = useLocation();
  return <p>Current page: {location.pathname}</p>;
}

function renderLogin() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={["/login"]}>
        <Login />
        <LocationDisplay />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe("Login Component", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("should display the login page", () => {
    renderLogin();

    expect(screen.getByText("Welcome Back")).toBeInTheDocument();
    expect(screen.getByText("Patient / User")).toBeInTheDocument();
    expect(screen.getByText("Hospital Staff")).toBeInTheDocument();
  });

  it("should login successfully as a patient", () => {
    renderLogin();

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "patient@elanvie.com" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "patient123" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Log In" }));

    expect(screen.getByText("Current page: /")).toBeInTheDocument();

    expect(JSON.parse(localStorage.getItem("hospitalUser"))).toEqual({
      email: "patient@elanvie.com",
      role: "patient"
    });
  });

  it("should login successfully as staff", () => {
    renderLogin();

    fireEvent.click(screen.getByRole("button", { name: "Hospital Staff" }));

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "staff@elanvie.com" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "staff123" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Log In" }));

    expect(screen.getByText("Current page: /")).toBeInTheDocument();

    expect(JSON.parse(localStorage.getItem("hospitalUser"))).toEqual({
      email: "staff@elanvie.com",
      role: "staff"
    });
  });

  it("should display an error for invalid credentials", () => {
    renderLogin();

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "wrong@email.com" }
    });

    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "wrongpassword" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Log In" }));

    expect(
      screen.getByText("Invalid email or password. Please try again.")
    ).toBeInTheDocument();
  });
});
