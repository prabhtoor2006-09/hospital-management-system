
import { useDispatch, useSelector } from "react-redux";
import { cancelBookingAsync } from "../redux/bookingsSlice";
import "./styles.css";

function formatCurrency(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

function Data() {
  const bookings = useSelector(
    (state) => state.bookings.bookings
  );

  const dispatch = useDispatch();

  async function deleteBooking(id) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (confirmed) {
      try {
        await dispatch(cancelBookingAsync(id)).unwrap();
      } catch (error) {
        console.error("Booking cancellation failed:", error);
        alert("Unable to cancel booking. Please try again.");
      }
    }
  }

  return (
    <main className="data-page">
      <div className="data-container">
        <div className="data-header">
          <p>ÉLAN VIE HOSPITALS</p>
          <h1>My Bookings</h1>
          <span>
            View your doctor appointments and room bookings.
          </span>
        </div>

        {bookings.length === 0 ? (
          <div className="no-bookings-card">
            <h3>No Bookings Yet</h3>
            <p>
              You haven't made any bookings yet.
              Book an appointment or reserve a room to see it here.
            </p>
          </div>
        ) : (
          <div className="booking-grid">
            {bookings.map((booking, index) => (
              <div
                className="booking-card"
                key={booking.id ?? index}
              >
                <div className="booking-top">
                  <span className="booking-type">
                    {booking.type || "Appointment"}
                  </span>

                  <span className="booking-status">
                    {booking.status || "Confirmed"}
                  </span>
                </div>

                {booking.type === "Room" ? (
                  <>
                    <h3>{booking.room || "Hospital Room"}</h3>

                    <div className="booking-info-rows">
                      <p>
                        <strong>Patient:</strong>{" "}
                        {booking.patientName || "Not provided"}
                      </p>

                      <p>
                        <strong>Date:</strong>{" "}
                        {booking.date || "Not provided"}
                      </p>

                      <p>
                        <strong>Duration:</strong>{" "}
                        {booking.days || 0} Day(s)
                      </p>

                      <p>
                        <strong>Rate:</strong>{" "}
                        {formatCurrency(booking.price)} / day
                      </p>

                      <div className="booking-total">
                        <span>Total Amount</span>
                        <strong>
                          {formatCurrency(booking.total)}
                        </strong>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <h3>{booking.doctor || "Doctor Appointment"}</h3>

                    <div className="booking-info-rows">
                      <p>
                        <strong>Patient:</strong>{" "}
                        {booking.patientName || "Not provided"}
                      </p>

                      <p>
                        <strong>Department:</strong>{" "}
                        {booking.department || "Not provided"}
                      </p>

                      <p>
                        <strong>Date:</strong>{" "}
                        {booking.date || "Not provided"}
                      </p>

                      <p>
                        <strong>Time:</strong>{" "}
                        {booking.time || "Not provided"}
                      </p>

                      <div className="booking-total">
                        <span>Consultation Fee</span>
                        <strong>
                          {formatCurrency(booking.price)}
                        </strong>
                      </div>
                    </div>
                  </>
                )}

                {booking.status === "Cancelled" ? (
                  <p className="booking-status">
                    Booking Cancelled
                  </p>
                ) : (
                  <button
                    type="button"
                    className="btn-cancel-booking"
                    onClick={() => deleteBooking(booking.id)}
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default Data;
