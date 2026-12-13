
import { describe, it, expect, beforeEach, vi } from "vitest";

beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
});

describe("Redux localStorage Persistence", () => {
  it("should save bookings to localStorage after a Redux update", async () => {
    const { store } = await import("../redux/store");
    const { addBooking } = await import("../redux/bookingsSlice");

    store.dispatch(
      addBooking({
        id: 42,
        patientName: "Aarav Sharma",
        type: "Room"
      })
    );

    const saved = JSON.parse(localStorage.getItem("bookings"));

    expect(saved).toHaveLength(1);

    expect(saved[0]).toMatchObject({
      id: 42,
      patientName: "Aarav Sharma",
      type: "Room",
      status: "Confirmed"
    });
  });

  it("should restore saved bookings when the store is loaded again", async () => {
    localStorage.setItem(
      "bookings",
      JSON.stringify([
        {
          id: 10,
          patientName: "Meera Kaur",
          type: "Room",
          status: "Confirmed"
        }
      ])
    );

    const { store } = await import("../redux/store");

    expect(store.getState().bookings.bookings).toHaveLength(1);

    expect(store.getState().bookings.bookings[0].patientName)
      .toBe("Meera Kaur");
  });
});
