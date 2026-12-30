using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestoHub.DAL.Data;

namespace RestoHub.API.Controllers;

[Authorize(Roles = "Admin")]
[ApiController]
[Route("api/admin/dashboard")]
public class AdminDashboardController : ControllerBase
{
    private readonly RestoHubDbContext _db;

    public AdminDashboardController(RestoHubDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetSummary()
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var todayStart = DateTime.UtcNow.Date;

        var todaysReservations = await _db.Reservations
            .CountAsync(r => r.ReservationDate == today && r.Status != "Cancelled");

        var pendingOrders = await _db.Orders
            .CountAsync(o => o.Status == "Pending" || o.Status == "Preparing");

        var todaysRevenue = await _db.Orders
            .Where(o => o.CreatedAt >= todayStart && o.Status != "Cancelled")
            .SumAsync(o => o.TotalAmount);

        var activeTables = await _db.DiningTables.CountAsync(t => t.IsActive);
        var availableMenuItems = await _db.MenuItems.CountAsync(m => m.IsAvailable);

        return Ok(new
        {
            todaysReservations,
            pendingOrders,
            todaysRevenue,
            activeTables,
            availableMenuItems
        });
    }
}