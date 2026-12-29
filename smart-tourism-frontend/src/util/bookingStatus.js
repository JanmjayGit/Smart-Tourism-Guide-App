export const deriveStatus = (booking) => {
    if (booking.bookingStatus !== 'CONFIRMED') return booking.bookingStatus;

    let checkOut = booking.checkOut;

    if (Array.isArray(checkOut)) {
        const [year, month, day] = checkOut;
        checkOut = new Date(year, month - 1, day);
    } else {
        checkOut = new Date(checkOut);
    }

    return checkOut < new Date() ? 'COMPLETED' : 'CONFIRMED';
};
