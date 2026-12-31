using System.ComponentModel.DataAnnotations;

namespace RestoHub.BLL.DTOs;

public record CreateReservationDto(
    [Required, Range(1, int.MaxValue, ErrorMessage = "Please select a valid dining table.")]
    int DiningTableId,

    [Required, StringLength(100, MinimumLength = 2, ErrorMessage = "Guest name must be between 2 and 100 characters.")]
    string GuestName,

    [Required, Phone(ErrorMessage = "Please provide a valid phone number."), StringLength(25, MinimumLength = 7)]
    string GuestPhone,

    [Range(1, 20, ErrorMessage = "Party size must be between 1 and 20 guests.")]
    int PartySize,

    [Required]
    DateOnly ReservationDate,

    [Required]
    TimeOnly TimeSlot
);

public record CancelReservationDto(
    [Required, StringLength(12, MinimumLength = 4)]
    string BookingCode,

    [Required, Phone(ErrorMessage = "Please provide the phone number used for booking."), StringLength(25, MinimumLength = 7)]
    string GuestPhone
);

public record ReservationDto(
    int Id,
    string BookingCode,
    int DiningTableId,
    string TableNumber,
    string GuestName,
    string GuestPhone,
    int PartySize,
    DateOnly ReservationDate,
    TimeOnly TimeSlot,
    string Status,
    DateTime CreatedAt
);

public record UpdateStatusDto(
    [Required, StringLength(30)]
    string Status
);