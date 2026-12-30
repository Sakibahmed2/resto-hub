namespace RestoHub.BLL.DTOs;

public record CreateReservationDto(
    int DiningTableId,
    string GuestName,
    string GuestPhone,
    int PartySize,
    DateOnly ReservationDate,
    TimeOnly TimeSlot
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

public record UpdateStatusDto(string Status);