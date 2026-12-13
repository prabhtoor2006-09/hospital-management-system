
import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";
import { useDispatch } from "react-redux";

import { useAuth } from "./context/useAuth";
import { fetchBookings } from "./redux/bookingsSlice";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Appointment from "./components/Appointment";
import RoomBook from "./components/RoomBook";
import Data from "./components/Data";
import Login from "./components/Login";
import StaffDashboard from "./components/StaffDashboard";
import ManageAppointments from "./components/ManageAppointments";
import PatientRecords from "./components/PatientRecords";

import "./App.css";

function AppRoutes() {
  const { user } = useAuth();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchBookings());
  }, [dispatch]);

  return (
    <Routes>
      <Route
        path="/login"
        element={
          user ? <Navigate to="/" replace /> : <Login />
        }
      />

      <Route
        path="/"
        element={
          user ? (
            <>
              <Navbar />
              {user.role === "staff" ? (
                <StaffDashboard />
              ) : (
                <Hero />
              )}
            </>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/booking"
        element={
          user ? (
            <>
              <Navbar />
              <Appointment />
            </>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/room-book"
        element={
          user ? (
            <>
              <Navbar />
              <RoomBook />
            </>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/bookings"
        element={
          user ? (
            <>
              <Navbar />
              <Data />
            </>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/manage-appointments"
        element={
          user?.role === "staff" ? (
            <>
              <Navbar />
              <ManageAppointments />
            </>
          ) : (
            <Navigate to={user ? "/" : "/login"} replace />
          )
        }
      />

      <Route
        path="/patient-records"
        element={
          user?.role === "staff" ? (
            <>
              <Navbar />
              <PatientRecords />
            </>
          ) : (
            <Navigate to={user ? "/" : "/login"} replace />
          )
        }
      />

      <Route
        path="*"
        element={
          <Navigate to={user ? "/" : "/login"} replace />
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
