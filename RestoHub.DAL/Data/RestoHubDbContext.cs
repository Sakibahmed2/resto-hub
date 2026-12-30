using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using RestoHub.DAL.Entities;

namespace RestoHub.DAL.Data;

public class RestoHubDbContext : IdentityDbContext<IdentityUser>
{
    public RestoHubDbContext(DbContextOptions<RestoHubDbContext> options) : base(options) { }

    public DbSet<MenuCategory> MenuCategories => Set<MenuCategory>();
    public DbSet<MenuItem> MenuItems => Set<MenuItem>();
    public DbSet<DiningTable> DiningTables => Set<DiningTable>();
    public DbSet<Reservation> Reservations => Set<Reservation>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Unique constraints & column precision
        modelBuilder.Entity<DiningTable>(e =>
        {
            e.HasIndex(t => t.TableNumber).IsUnique();
            e.Property(t => t.TableNumber).HasMaxLength(20).IsRequired();
            e.Property(t => t.LocationZone).HasMaxLength(50);
        });

        modelBuilder.Entity<MenuCategory>(e =>
        {
            e.Property(c => c.Name).HasMaxLength(100).IsRequired();
        });

        modelBuilder.Entity<MenuItem>(e =>
        {
            e.Property(m => m.Name).HasMaxLength(150).IsRequired();
            e.Property(m => m.Description).HasMaxLength(500);
            e.Property(m => m.ImageUrl).HasMaxLength(300);
            e.Property(m => m.Price).HasColumnType("decimal(18,2)");
        });

        modelBuilder.Entity<Reservation>(e =>
        {
            e.HasIndex(r => r.BookingCode).IsUnique();
            e.Property(r => r.BookingCode).HasMaxLength(12).IsRequired();
            e.Property(r => r.GuestName).HasMaxLength(100).IsRequired();
            e.Property(r => r.GuestPhone).HasMaxLength(25).IsRequired();
            e.Property(r => r.Status).HasMaxLength(30).HasDefaultValue("Pending");
        });

        modelBuilder.Entity<Order>(e =>
        {
            e.HasIndex(o => o.OrderCode).IsUnique();
            e.Property(o => o.OrderCode).HasMaxLength(12).IsRequired();
            e.Property(o => o.GuestName).HasMaxLength(100).IsRequired();
            e.Property(o => o.GuestPhone).HasMaxLength(25).IsRequired();
            e.Property(o => o.TotalAmount).HasColumnType("decimal(18,2)");
            e.Property(o => o.Status).HasMaxLength(30).HasDefaultValue("Pending");
        });

        modelBuilder.Entity<OrderItem>(e =>
        {
            e.Property(oi => oi.UnitPrice).HasColumnType("decimal(18,2)");
        });

        // Starter Seed Data
        modelBuilder.Entity<MenuCategory>().HasData(
            new MenuCategory { Id = 1, Name = "Starters", DisplayOrder = 1 },
            new MenuCategory { Id = 2, Name = "Mains", DisplayOrder = 2 },
            new MenuCategory { Id = 3, Name = "Desserts", DisplayOrder = 3 },
            new MenuCategory { Id = 4, Name = "Beverages", DisplayOrder = 4 }
        );

        modelBuilder.Entity<MenuItem>().HasData(
            new MenuItem { Id = 1, CategoryId = 1, Name = "Crispy Calamari", Description = "Lightly battered squid rings with garlic aioli.", Price = 9.50m, IsVegetarian = false, IsAvailable = true },
            new MenuItem { Id = 2, CategoryId = 1, Name = "Bruschetta Trio", Description = "Toasted sourdough with tomato basil, ricotta, and olive tapenade.", Price = 7.99m, IsVegetarian = true, IsAvailable = true },
            new MenuItem { Id = 3, CategoryId = 2, Name = "Grilled Ribeye Steak", Description = "300g prime cut with herb butter and roasted potatoes.", Price = 26.00m, IsVegetarian = false, IsAvailable = true },
            new MenuItem { Id = 4, CategoryId = 2, Name = "Truffle Mushroom Risotto", Description = "Creamy Arborio rice with wild mushrooms and parmesan.", Price = 18.50m, IsVegetarian = true, IsAvailable = true },
            new MenuItem { Id = 5, CategoryId = 3, Name = "Tiramisu", Description = "Classic espresso-soaked savoiardi with mascarpone cream.", Price = 8.00m, IsVegetarian = true, IsAvailable = true },
            new MenuItem { Id = 6, CategoryId = 4, Name = "Sparkling Berry Lemonade", Description = "Fresh lemon juice, muddled berries, and soda.", Price = 4.50m, IsVegetarian = true, IsAvailable = true }
        );

        modelBuilder.Entity<DiningTable>().HasData(
            new DiningTable { Id = 1, TableNumber = "T-01", Capacity = 2, LocationZone = "Window", IsActive = true },
            new DiningTable { Id = 2, TableNumber = "T-02", Capacity = 4, LocationZone = "Main Hall", IsActive = true },
            new DiningTable { Id = 3, TableNumber = "T-03", Capacity = 4, LocationZone = "Main Hall", IsActive = true },
            new DiningTable { Id = 4, TableNumber = "T-04", Capacity = 6, LocationZone = "Patio", IsActive = true },
            new DiningTable { Id = 5, TableNumber = "T-05", Capacity = 8, LocationZone = "Private Room", IsActive = true }
        );
    }
}