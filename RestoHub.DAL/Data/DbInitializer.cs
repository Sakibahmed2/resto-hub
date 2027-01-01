using Microsoft.EntityFrameworkCore;
using RestoHub.DAL.Entities;

namespace RestoHub.DAL.Data;

public static class DbInitializer
{
    public static async Task SeedAsync(RestoHubDbContext context)
    {
        Console.WriteLine("[Seed] Applying migrations...");
        await context.Database.MigrateAsync();

        // 1. Seed Categories (ensures all 4 exist)
        var categoryNames = new[] { "Starters", "Mains", "Desserts", "Beverages" };
        var existingCategories = await context.MenuCategories
            .Select(c => c.Name)
            .ToListAsync();

        var newCategories = categoryNames
            .Where(name => !existingCategories.Contains(name))
            .Select(name => new MenuCategory { Name = name })
            .ToList();

        if (newCategories.Count > 0)
        {
            await context.MenuCategories.AddRangeAsync(newCategories);
            await context.SaveChangesAsync();
            Console.WriteLine($"[Seed] Added {newCategories.Count} MenuCategories.");
        }

        var catMap = await context.MenuCategories.ToDictionaryAsync(c => c.Name, c => c.Id);

        // 2. Seed MenuItems (10 dishes)
        var seedMenuItems = new List<MenuItem>
        {
            new()
            {
                Name = "Bruschetta Trio",
                Description = "Toasted sourdough topped with tomato basil, whipped ricotta, and olive tapenade.",
                Price = 7.99m,
                CategoryId = catMap["Starters"],
                IsVegetarian = true,
                IsAvailable = true,
                ImageUrl = "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=900&q=80"
            },
            new()
            {
                Name = "Crispy Calamari",
                Description = "Lightly battered squid rings served with charred lemon and roasted garlic aioli.",
                Price = 9.50m,
                CategoryId = catMap["Starters"],
                IsVegetarian = false,
                IsAvailable = true,
                ImageUrl = "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=900&q=80"
            },
            new()
            {
                Name = "Roasted Tomato Soup",
                Description = "Slow-roasted heirloom tomatoes blended with cream, fresh basil, and herb croutons.",
                Price = 6.50m,
                CategoryId = catMap["Starters"],
                IsVegetarian = true,
                IsAvailable = true,
                ImageUrl = "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=80"
            },
            new()
            {
                Name = "Grilled Ribeye Steak",
                Description = "300g prime cut seared over open flame with herb butter and rosemary potatoes.",
                Price = 26.00m,
                CategoryId = catMap["Mains"],
                IsVegetarian = false,
                IsAvailable = true,
                ImageUrl = "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80"
            },
            new()
            {
                Name = "Truffle Mushroom Risotto",
                Description = "Creamy Arborio rice slow-cooked with wild mushrooms, truffle oil, and aged parmesan.",
                Price = 18.50m,
                CategoryId = catMap["Mains"],
                IsVegetarian = true,
                IsAvailable = true,
                ImageUrl = "https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=900&q=80"
            },
            new()
            {
                Name = "Pan-Seared Salmon",
                Description = "Crispy-skin Atlantic salmon with garlic asparagus, lemon butter, and wild rice.",
                Price = 22.75m,
                CategoryId = catMap["Mains"],
                IsVegetarian = false,
                IsAvailable = true,
                ImageUrl = "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80"
            },
            new()
            {
                Name = "Wood-Fired Margherita",
                Description = "Neapolitan blistered crust with San Marzano sauce, mozzarella, and sweet basil.",
                Price = 14.50m,
                CategoryId = catMap["Mains"],
                IsVegetarian = true,
                IsAvailable = true,
                ImageUrl = "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=80"
            },
            new()
            {
                Name = "Tiramisu",
                Description = "Classic espresso-soaked savoiardi layered with mascarpone cream and cocoa.",
                Price = 8.00m,
                CategoryId = catMap["Desserts"],
                IsVegetarian = true,
                IsAvailable = true,
                ImageUrl = "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80"
            },
            new()
            {
                Name = "Molten Lava Cake",
                Description = "Warm dark chocolate cake with a flowing ganache center and vanilla gelato.",
                Price = 9.25m,
                CategoryId = catMap["Desserts"],
                IsVegetarian = true,
                IsAvailable = true,
                ImageUrl = "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=900&q=80"
            },
            new()
            {
                Name = "Sparkling Berry Lemonade",
                Description = "Freshly squeezed lemon juice, muddled berries, mint, and sparkling soda.",
                Price = 4.50m,
                CategoryId = catMap["Beverages"],
                IsVegetarian = true,
                IsAvailable = true,
                ImageUrl = "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80"
            }
        };

        var existingMenuNames = await context.MenuItems.Select(m => m.Name).ToListAsync();
        var missingMenuItems = seedMenuItems.Where(i => !existingMenuNames.Contains(i.Name)).ToList();
        if (missingMenuItems.Count > 0)
        {
            await context.MenuItems.AddRangeAsync(missingMenuItems);
            await context.SaveChangesAsync();
            Console.WriteLine($"[Seed] Added {missingMenuItems.Count} MenuItems.");
        }

        // 3. Seed DiningTables (10 tables)
        var seedTables = new List<DiningTable>
        {
            new() { TableNumber = "T1",  Capacity = 2,  LocationZone = "Window" },
            new() { TableNumber = "T2",  Capacity = 2,  LocationZone = "Window" },
            new() { TableNumber = "T3",  Capacity = 4,  LocationZone = "Main Hall" },
            new() { TableNumber = "T4",  Capacity = 4,  LocationZone = "Main Hall" },
            new() { TableNumber = "T5",  Capacity = 4,  LocationZone = "Main Hall" },
            new() { TableNumber = "T6",  Capacity = 6,  LocationZone = "Patio" },
            new() { TableNumber = "T7",  Capacity = 6,  LocationZone = "Patio" },
            new() { TableNumber = "T8",  Capacity = 8,  LocationZone = "Private Room" },
            new() { TableNumber = "T9",  Capacity = 10, LocationZone = "Private Room" },
            new() { TableNumber = "T10", Capacity = 2,  LocationZone = "Bar Counter" }
        };

        var existingTableNumbers = await context.DiningTables.Select(t => t.TableNumber).ToListAsync();
        var missingTables = seedTables.Where(t => !existingTableNumbers.Contains(t.TableNumber)).ToList();
        if (missingTables.Count > 0)
        {
            await context.DiningTables.AddRangeAsync(missingTables);
            await context.SaveChangesAsync();
            Console.WriteLine($"[Seed] Added {missingTables.Count} DiningTables.");
        }

        var tableMap = await context.DiningTables.ToDictionaryAsync(t => t.TableNumber, t => t.Id);

        // 4. Seed Reservations (10 reservations)
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var tomorrow = today.AddDays(1);
        var yesterday = today.AddDays(-1);

        var seedReservations = new List<Reservation>
        {
            new() { BookingCode = "RSV-1042AB", DiningTableId = tableMap["T1"],  GuestName = "Arif Hasan",       GuestPhone = "+8801711223344", PartySize = 2, ReservationDate = today,     TimeSlot = new TimeOnly(19, 30), Status = "Confirmed" },
            new() { BookingCode = "RSV-2085CD", DiningTableId = tableMap["T3"],  GuestName = "Nadia Rahman",     GuestPhone = "+8801812334455", PartySize = 4, ReservationDate = today,     TimeSlot = new TimeOnly(21, 0),  Status = "Pending" },
            new() { BookingCode = "RSV-3190EF", DiningTableId = tableMap["T6"],  GuestName = "Tanvir Ahmed",     GuestPhone = "+8801913445566", PartySize = 5, ReservationDate = today,     TimeSlot = new TimeOnly(18, 0),  Status = "Seated" },
            new() { BookingCode = "RSV-4421GH", DiningTableId = tableMap["T2"],  GuestName = "Farhana Islam",    GuestPhone = "+8801614556677", PartySize = 2, ReservationDate = tomorrow,  TimeSlot = new TimeOnly(13, 30), Status = "Confirmed" },
            new() { BookingCode = "RSV-5509JK", DiningTableId = tableMap["T8"],  GuestName = "Sajid Chowdhury",  GuestPhone = "+8801515667788", PartySize = 8, ReservationDate = tomorrow,  TimeSlot = new TimeOnly(19, 30), Status = "Pending" },
            new() { BookingCode = "RSV-6632LM", DiningTableId = tableMap["T4"],  GuestName = "Mehedi Karim",     GuestPhone = "+8801716778899", PartySize = 3, ReservationDate = yesterday, TimeSlot = new TimeOnly(19, 30), Status = "Completed" },
            new() { BookingCode = "RSV-7784NP", DiningTableId = tableMap["T7"],  GuestName = "Riya Sultana",     GuestPhone = "+8801817889900", PartySize = 4, ReservationDate = today,     TimeSlot = new TimeOnly(12, 0),  Status = "Cancelled" },
            new() { BookingCode = "RSV-8810QR", DiningTableId = tableMap["T5"],  GuestName = "Kamrul Hossain",   GuestPhone = "+8801718990011", PartySize = 4, ReservationDate = today,     TimeSlot = new TimeOnly(13, 30), Status = "Confirmed" },
            new() { BookingCode = "RSV-9923ST", DiningTableId = tableMap["T9"],  GuestName = "Sumaiya Akter",    GuestPhone = "+8801919001122", PartySize = 9, ReservationDate = tomorrow,  TimeSlot = new TimeOnly(21, 0),  Status = "Pending" },
            new() { BookingCode = "RSV-1034UV", DiningTableId = tableMap["T10"], GuestName = "Rafiqul Islam",    GuestPhone = "+8801610112233", PartySize = 2, ReservationDate = yesterday, TimeSlot = new TimeOnly(18, 0),  Status = "Completed" }
        };

        var existingBookingCodes = await context.Reservations.Select(r => r.BookingCode).ToListAsync();
        var missingReservations = seedReservations.Where(r => !existingBookingCodes.Contains(r.BookingCode)).ToList();
        if (missingReservations.Count > 0)
        {
            await context.Reservations.AddRangeAsync(missingReservations);
            await context.SaveChangesAsync();
            Console.WriteLine($"[Seed] Added {missingReservations.Count} Reservations.");
        }

        // 5. Seed Orders (10 orders with OrderItems)
        var menuByName = await context.MenuItems.ToDictionaryAsync(m => m.Name);

        Order BuildOrder(string code, string name, string phone, string status, DateTime createdAt, params (string item, int qty)[] lines)
        {
            var orderItems = lines.Select(l =>
            {
                var dish = menuByName[l.item];
                return new OrderItem
                {
                    MenuItemId = dish.Id,
                    Quantity = l.qty,
                    UnitPrice = dish.Price
                };
            }).ToList();

            return new Order
            {
                OrderCode = code,
                GuestName = name,
                GuestPhone = phone,
                Status = status,
                TotalAmount = orderItems.Sum(i => i.UnitPrice * i.Quantity),
                CreatedAt = createdAt,
                OrderItems = orderItems
            };
        }

        var now = DateTime.UtcNow;
        var seedOrders = new List<Order>
        {
            BuildOrder("ORD-101AA1", "Arif Hasan",      "+8801711223344", "Preparing", now.AddMinutes(-15), ("Grilled Ribeye Steak", 1), ("Sparkling Berry Lemonade", 2)),
            BuildOrder("ORD-202BB2", "Nadia Rahman",    "+8801812334455", "Pending",   now.AddMinutes(-10), ("Truffle Mushroom Risotto", 2), ("Bruschetta Trio", 1), ("Tiramisu", 2)),
            BuildOrder("ORD-303CC3", "Tanvir Ahmed",    "+8801913445566", "Ready",     now.AddMinutes(-25), ("Crispy Calamari", 1), ("Pan-Seared Salmon", 2)),
            BuildOrder("ORD-404DD4", "Farhana Islam",   "+8801614556677", "Completed", now.AddHours(-2),    ("Wood-Fired Margherita", 1), ("Molten Lava Cake", 1)),
            BuildOrder("ORD-505EE5", "Sajid Chowdhury", "+8801515667788", "Pending",   now.AddMinutes(-5),  ("Grilled Ribeye Steak", 2), ("Roasted Tomato Soup", 2)),
            BuildOrder("ORD-606FF6", "Mehedi Karim",    "+8801716778899", "Cancelled", now.AddHours(-3),    ("Roasted Tomato Soup", 2), ("Bruschetta Trio", 1)),
            BuildOrder("ORD-707GG7", "Riya Sultana",    "+8801817889900", "Preparing", now.AddMinutes(-20), ("Pan-Seared Salmon", 1), ("Tiramisu", 1), ("Sparkling Berry Lemonade", 1)),
            BuildOrder("ORD-808HH8", "Kamrul Hossain",  "+8801718990011", "Ready",     now.AddMinutes(-30), ("Wood-Fired Margherita", 2), ("Crispy Calamari", 1)),
            BuildOrder("ORD-909JJ9", "Sumaiya Akter",   "+8801919001122", "Completed", now.AddHours(-1),    ("Truffle Mushroom Risotto", 1), ("Molten Lava Cake", 2)),
            BuildOrder("ORD-110KK0", "Rafiqul Islam",   "+8801610112233", "Pending",   now.AddMinutes(-3),  ("Bruschetta Trio", 2), ("Grilled Ribeye Steak", 1))
        };

        var existingOrderCodes = await context.Orders.Select(o => o.OrderCode).ToListAsync();
        var missingOrders = seedOrders.Where(o => !existingOrderCodes.Contains(o.OrderCode)).ToList();
        if (missingOrders.Count > 0)
        {
            await context.Orders.AddRangeAsync(missingOrders);
            await context.SaveChangesAsync();
            Console.WriteLine($"[Seed] Added {missingOrders.Count} Orders.");
        }

        Console.WriteLine(
            $"[Seed] Complete -> Categories: {await context.MenuCategories.CountAsync()}, " +
            $"MenuItems: {await context.MenuItems.CountAsync()}, " +
            $"Tables: {await context.DiningTables.CountAsync()}, " +
            $"Reservations: {await context.Reservations.CountAsync()}, " +
            $"Orders: {await context.Orders.CountAsync()}"
        );
    }
}