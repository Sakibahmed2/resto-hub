using System.Security.Cryptography;
using Microsoft.EntityFrameworkCore;
using RestoHub.BLL.DTOs;
using RestoHub.DAL.Data;
using RestoHub.DAL.Entities;

namespace RestoHub.BLL.Services;

public class ReservationService
{
    private readonly RestoHubDbContext _db;

    private static readonly string[] ValidStatuses =
        ["Pending", "Confirmed", "Seated", "Completed", "Cancelled"];

    public ReservationService(RestoHubDbContext db) => _db = db;

    public async Task<(ReservationDto? Data, string? Error)> CreateAsync(CreateReservationDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.GuestName) || string.IsNullOrWhiteSpace(dto.GuestPhone))
            return (null, "Guest name and phone number are required.");

        if (dto.PartySize <= 0)
            return (null, "Party size must be at least 1.");

        var table = await _db.DiningTables
            .FirstOrDefaultAsync(t => t.Id == dto.DiningTableId && t.IsActive);

        if (table is null)
            return (null, "Selected dining table was not found or is inactive.");

        if (table.Capacity < dto.PartySize)
            return (null, $"Table {table.TableNumber} only seats up to {table.Capacity} guests.");


        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        if (dto.ReservationDate < today)
            return (null, "Reservation date cannot be in the past.");

        if (dto.ReservationDate == today && dto.TimeSlot <= TimeOnly.FromDateTime(DateTime.UtcNow))
            return (null, "Time slot for today must be in the future.");

        // Prevent double booking for the same table, date, and slot
        var isAlreadyBooked = await _db.Reservations.AnyAsync(r =>
            r.DiningTableId == dto.DiningTableId
            && r.ReservationDate == dto.ReservationDate
            && r.TimeSlot == dto.TimeSlot
            && r.Status != "Cancelled"
            && r.Status != "Completed");

        if (isAlreadyBooked)
            return (null, $"Table {table.TableNumber} is already booked for that date and time slot.");

        var reservation = new Reservation
        {
            BookingCode = GenerateCode("RSV"),
            DiningTableId = dto.DiningTableId,
            GuestName = dto.GuestName.Trim(),
            GuestPhone = dto.GuestPhone.Trim(),
            PartySize = dto.PartySize,
            ReservationDate = dto.ReservationDate,
            TimeSlot = dto.TimeSlot,
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };

        _db.Reservations.Add(reservation);
        await _db.SaveChangesAsync();

        var result = new ReservationDto(
            reservation.Id, reservation.BookingCode, table.Id, table.TableNumber,
            reservation.GuestName, reservation.GuestPhone, reservation.PartySize,
            reservation.ReservationDate, reservation.TimeSlot, reservation.Status, reservation.CreatedAt);

        return (result, null);
    }

    public async Task<ReservationDto?> TrackByCodeAsync(string bookingCode)
    {
        var code = bookingCode.Trim().ToUpperInvariant();
        return await _db.Reservations
            .Include(r => r.DiningTable)
            .Where(r => r.BookingCode == code)
            .Select(r => new ReservationDto(
                r.Id, r.BookingCode, r.DiningTableId, r.DiningTable.TableNumber,
                r.GuestName, r.GuestPhone, r.PartySize,
                r.ReservationDate, r.TimeSlot, r.Status, r.CreatedAt))
            .FirstOrDefaultAsync();
    }

    public async Task<object> GetPagedAsync(
        DateOnly? date, string? status, int page = 1, int pageSize = 20)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = _db.Reservations.Include(r => r.DiningTable).AsQueryable();

        if (date.HasValue)
            query = query.Where(r => r.ReservationDate == date.Value);

        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(r => r.Status == status);

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(r => r.ReservationDate)
            .ThenBy(r => r.TimeSlot)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(r => new ReservationDto(
                r.Id, r.BookingCode, r.DiningTableId, r.DiningTable.TableNumber,
                r.GuestName, r.GuestPhone, r.PartySize,
                r.ReservationDate, r.TimeSlot, r.Status, r.CreatedAt))
            .ToListAsync();

        return new { total, page, pageSize, items };
    }

    public async Task<(bool Ok, string? Error)> UpdateStatusAsync(int id, string status)
    {
        if (!ValidStatuses.Contains(status))
            return (false, $"Invalid status. Allowed: {string.Join(", ", ValidStatuses)}");

        var entity = await _db.Reservations.FindAsync(id);
        if (entity is null)
            return (false, "Reservation not found.");

        entity.Status = status;
        await _db.SaveChangesAsync();
        return (true, null);
    }

    private static string GenerateCode(string prefix)
    {
        const string chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        var suffix = new char[6];
        for (int i = 0; i < suffix.Length; i++)
            suffix[i] = chars[RandomNumberGenerator.GetInt32(chars.Length)];

        return $"{prefix}-{new string(suffix)}";
    }

    public async Task<(bool Ok, string? Error)> CancelByGuestAsync(CancelReservationDto dto)
{
    var code = dto.BookingCode.Trim().ToUpperInvariant();
    var phone = dto.GuestPhone.Trim();

    var reservation = await _db.Reservations
        .FirstOrDefaultAsync(r => r.BookingCode == code);

    if (reservation is null)
        return (false, "Reservation not found.");

    // Normalize whitespace/dashes so "+880 1712-345678" matches "+8801712345678"
    static string NormalizePhone(string value) =>
        new(value.Where(char.IsDigit).ToArray());

    if (NormalizePhone(reservation.GuestPhone) != NormalizePhone(phone))
        return (false, "Phone number does not match this booking.");

    if (reservation.Status is "Cancelled" or "Completed" or "Seated")
        return (false, $"Reservation cannot be cancelled because it is already {reservation.Status}.");

    reservation.Status = "Cancelled";
    await _db.SaveChangesAsync();
    return (true, null);
}
}