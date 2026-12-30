using Microsoft.EntityFrameworkCore;
using RestoHub.BLL.DTOs;
using RestoHub.DAL.Data;
using RestoHub.DAL.Entities;

namespace RestoHub.BLL.Services;

public class TableService
{
    private readonly RestoHubDbContext _db;

    public TableService(RestoHubDbContext db) => _db = db;

    public async Task<List<DiningTableDto>> GetAllAsync() =>
        await _db.DiningTables
            .OrderBy(t => t.TableNumber)
            .Select(t => new DiningTableDto(t.Id, t.TableNumber, t.Capacity, t.LocationZone, t.IsActive))
            .ToListAsync();

    public async Task<List<DiningTableDto>> GetAvailableTablesAsync(
        DateOnly date,
        TimeOnly timeSlot,
        int partySize)
    {
        var bookedTableIds = await _db.Reservations
            .Where(r => r.ReservationDate == date
                     && r.TimeSlot == timeSlot
                     && r.Status != "Cancelled"
                     && r.Status != "Completed")
            .Select(r => r.DiningTableId)
            .ToListAsync();

        return await _db.DiningTables
            .Where(t => t.IsActive
                     && t.Capacity >= partySize
                     && !bookedTableIds.Contains(t.Id))
            .OrderBy(t => t.Capacity)
            .ThenBy(t => t.TableNumber)
            .Select(t => new DiningTableDto(t.Id, t.TableNumber, t.Capacity, t.LocationZone, t.IsActive))
            .ToListAsync();
    }

    public async Task<DiningTableDto> CreateAsync(UpsertDiningTableDto dto)
    {
        var entity = new DiningTable
        {
            TableNumber = dto.TableNumber.Trim().ToUpper(),
            Capacity = dto.Capacity,
            LocationZone = dto.LocationZone.Trim(),
            IsActive = dto.IsActive
        };

        _db.DiningTables.Add(entity);
        await _db.SaveChangesAsync();

        return new DiningTableDto(entity.Id, entity.TableNumber, entity.Capacity, entity.LocationZone, entity.IsActive);
    }

    public async Task<bool> UpdateAsync(int id, UpsertDiningTableDto dto)
    {
        var entity = await _db.DiningTables.FindAsync(id);
        if (entity is null) return false;

        entity.TableNumber = dto.TableNumber.Trim().ToUpper();
        entity.Capacity = dto.Capacity;
        entity.LocationZone = dto.LocationZone.Trim();
        entity.IsActive = dto.IsActive;

        await _db.SaveChangesAsync();
        return true;
    }
}