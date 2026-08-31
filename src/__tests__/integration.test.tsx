import { store } from '../store';
import { getDoctorsList } from '../features/consultations/data/mockDoctors';
import { addBooking } from '../features/consultations/slices/consultationSlice';

describe('Integration Flow: Browse -> Select Doctor -> Select Slot -> Confirm -> Verify', () => {
  it('should successfully simulate the complete booking workflow', () => {
    // Step 1: Browse Doctor Listing
    const searchRes = getDoctorsList(1, 10, '', {});
    expect(searchRes.doctors.length).toBe(10);
    const selectedDoctor = searchRes.doctors[0];
    expect(selectedDoctor).toBeDefined();

    // Step 2: View Doctor Details
    expect(selectedDoctor.name).toBeTruthy();
    expect(selectedDoctor.specialization).toBeTruthy();
    expect(selectedDoctor.consultationFee).toBeGreaterThan(0);

    // Step 3: Select Available Slot & Book Appointment
    const activeDateStr = '2026-08-30';
    const selectedSlot = '10:00 AM';

    // Verify slot is available initially (bookings list is empty)
    const existingBookings = store.getState().consultations.bookings;
    const isBooked = existingBookings.some(
      (b) =>
        b.doctorId === selectedDoctor.id &&
        b.date === activeDateStr &&
        b.timeSlot === selectedSlot
    );
    expect(isBooked).toBe(false);

    // Step 4: Dispatch Booking Confirmation (Server simulated response)
    const mockConfirmBooking = {
      id: 'mock-booking-id-123',
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      specialization: selectedDoctor.specialization,
      date: activeDateStr,
      timeSlot: selectedSlot,
      status: 'confirmed' as const,
      createdAt: new Date().toISOString(),
    };

    store.dispatch(addBooking(mockConfirmBooking));

    // Step 5: Verify Upcoming Consultations List Updated
    const updatedBookings = store.getState().consultations.bookings;
    const foundBooking = updatedBookings.find((b) => b.id === 'mock-booking-id-123');

    expect(foundBooking).toBeDefined();
    expect(foundBooking?.doctorId).toBe(selectedDoctor.id);
    expect(foundBooking?.status).toBe('confirmed');
    expect(foundBooking?.date).toBe(activeDateStr);
    expect(foundBooking?.timeSlot).toBe(selectedSlot);
  });
});
