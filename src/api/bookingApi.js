
const API_URL = "http://localhost:3001/bookings";

// GET: Fetch all bookings
export async function getBookings() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("Failed to fetch bookings");
  }

  return await response.json();
}

// POST: Create a new booking
export async function createBooking(booking) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(booking)
  });

  if (!response.ok) {
    throw new Error("Failed to create booking");
  }

  return await response.json();
}

// PATCH: Update booking status
export async function updateBooking(id, status) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ status })
  });

  if (!response.ok) {
    throw new Error("Failed to update booking");
  }

  return await response.json();
}

// DELETE: Delete a booking
export async function deleteBooking(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE"
  });

  if (!response.ok) {
    throw new Error("Failed to delete booking");
  }

  return id;
}
