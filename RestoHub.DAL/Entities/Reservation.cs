namespace RestoHub.DAL.Entities;

public class Reservation
{
    public int Id { get; set; }
    public string BookingCode { get; set; } = string.Empty;
    public int DiningTableId { get; set; }
    public DiningTable DiningTable { get; set; } = null!;

    public string GuestName { get; set; } = string.Empty;
    public string GuestPhone { get; set; } = string.Empty;
    public int PartySize { get; set; }
    public DateOnly ReservationDate { get; set; }
    public TimeOnly TimeSlot { get; set; }
    public string Status { get; set; } = "Pending";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}