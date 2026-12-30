using System.Security.Cryptography;
using Microsoft.EntityFrameworkCore;
using RestoHub.BLL.DTOs;
using RestoHub.DAL.Data;
using RestoHub.DAL.Entities;

namespace RestoHub.BLL.Services;

public class OrderService
{
    private readonly RestoHubDbContext _db;

    private static readonly string[] ValidStatuses =
        ["Pending", "Preparing", "Ready", "Completed", "Cancelled"];

    public OrderService(RestoHubDbContext db) => _db = db;

    public async Task<(OrderDto? Data, string? Error)> CreateAsync(CreateOrderDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.GuestName) || string.IsNullOrWhiteSpace(dto.GuestPhone))
            return (null, "Guest name and phone number are required.");

        if (dto.Items is null || dto.Items.Count == 0)
            return (null, "Order must contain at least one item.");

        if (dto.Items.Any(i => i.Quantity <= 0))
            return (null, "Each item quantity must be at least 1.");

        // Validate optional dining table
        string? tableNumber = null;
        if (dto.DiningTableId.HasValue)
        {
            var table = await _db.DiningTables
                .FirstOrDefaultAsync(t => t.Id == dto.DiningTableId.Value && t.IsActive);
            if (table is null)
                return (null, "Selected dining table was not found or is inactive.");
            tableNumber = table.TableNumber;
        }

        // Load real prices from DB (never trust client-supplied prices)
        var requestedIds = dto.Items.Select(i => i.MenuItemId).Distinct().ToList();
        var menuItems = await _db.MenuItems
            .Where(m => requestedIds.Contains(m.Id) && m.IsAvailable)
            .ToDictionaryAsync(m => m.Id);

        if (menuItems.Count != requestedIds.Count)
            return (null, "One or more menu items are unavailable or do not exist.");

        var order = new Order
        {
            OrderCode = GenerateCode("ORD"),
            GuestName = dto.GuestName.Trim(),
            GuestPhone = dto.GuestPhone.Trim(),
            DiningTableId = dto.DiningTableId,
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };

        decimal total = 0;
        var itemDtos = new List<OrderItemDto>();

        foreach (var reqItem in dto.Items)
        {
            var dbItem = menuItems[reqItem.MenuItemId];
            var lineTotal = dbItem.Price * reqItem.Quantity;
            total += lineTotal;

            order.OrderItems.Add(new OrderItem
            {
                MenuItemId = dbItem.Id,
                Quantity = reqItem.Quantity,
                UnitPrice = dbItem.Price
            });

            itemDtos.Add(new OrderItemDto(dbItem.Id, dbItem.Name, reqItem.Quantity, dbItem.Price, lineTotal));
        }

        order.TotalAmount = total;

        _db.Orders.Add(order);
        await _db.SaveChangesAsync();

        var result = new OrderDto(
            order.Id, order.OrderCode, order.GuestName, order.GuestPhone,
            order.DiningTableId, tableNumber, order.TotalAmount, order.Status,
            order.CreatedAt, itemDtos);

        return (result, null);
    }

    public async Task<OrderDto?> TrackByCodeAsync(string orderCode)
    {
        var code = orderCode.Trim().ToUpperInvariant();
        return await _db.Orders
            .Include(o => o.DiningTable)
            .Include(o => o.OrderItems).ThenInclude(oi => oi.MenuItem)
            .Where(o => o.OrderCode == code)
            .Select(o => new OrderDto(
                o.Id, o.OrderCode, o.GuestName, o.GuestPhone,
                o.DiningTableId, o.DiningTable != null ? o.DiningTable.TableNumber : null,
                o.TotalAmount, o.Status, o.CreatedAt,
                o.OrderItems.Select(oi => new OrderItemDto(
                    oi.MenuItemId, oi.MenuItem.Name, oi.Quantity, oi.UnitPrice, oi.UnitPrice * oi.Quantity
                )).ToList()))
            .FirstOrDefaultAsync();
    }

    public async Task<object> GetPagedAsync(string? status, int page = 1, int pageSize = 20)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = _db.Orders
            .Include(o => o.DiningTable)
            .Include(o => o.OrderItems).ThenInclude(oi => oi.MenuItem)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(o => o.Status == status);

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(o => o.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(o => new OrderDto(
                o.Id, o.OrderCode, o.GuestName, o.GuestPhone,
                o.DiningTableId, o.DiningTable != null ? o.DiningTable.TableNumber : null,
                o.TotalAmount, o.Status, o.CreatedAt,
                o.OrderItems.Select(oi => new OrderItemDto(
                    oi.MenuItemId, oi.MenuItem.Name, oi.Quantity, oi.UnitPrice, oi.UnitPrice * oi.Quantity
                )).ToList()))
            .ToListAsync();

        return new { total, page, pageSize, items };
    }

    public async Task<(bool Ok, string? Error)> UpdateStatusAsync(int id, string status)
    {
        if (!ValidStatuses.Contains(status))
            return (false, $"Invalid status. Allowed: {string.Join(", ", ValidStatuses)}");

        var entity = await _db.Orders.FindAsync(id);
        if (entity is null)
            return (false, "Order not found.");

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
}