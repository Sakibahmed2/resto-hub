using Microsoft.EntityFrameworkCore;
using RestoHub.BLL.DTOs;
using RestoHub.DAL.Data;
using RestoHub.DAL.Entities;

namespace RestoHub.BLL.Services;

public class MenuService
{
    private readonly RestoHubDbContext _db;

    public MenuService(RestoHubDbContext db) => _db = db;

    public async Task<List<MenuCategoryDto>> GetCategoriesAsync() =>
        await _db.MenuCategories
            .OrderBy(c => c.DisplayOrder)
            .Select(c => new MenuCategoryDto(c.Id, c.Name, c.DisplayOrder))
            .ToListAsync();

    public async Task<List<MenuItemDto>> GetMenuAsync(
        int? categoryId = null,
        bool? isVegetarian = null,
        string? search = null,
        bool includeUnavailable = false)
    {
        var query = _db.MenuItems.Include(m => m.Category).AsQueryable();

        if (!includeUnavailable)
            query = query.Where(m => m.IsAvailable);

        if (categoryId.HasValue)
            query = query.Where(m => m.CategoryId == categoryId.Value);

        if (isVegetarian.HasValue)
            query = query.Where(m => m.IsVegetarian == isVegetarian.Value);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(m =>
                m.Name.ToLower().Contains(term) ||
                (m.Description != null && m.Description.ToLower().Contains(term)));
        }

        return await query
            .OrderBy(m => m.Category.DisplayOrder)
            .ThenBy(m => m.Name)
            .Select(m => new MenuItemDto(
                m.Id, m.CategoryId, m.Category.Name, m.Name,
                m.Description, m.Price, m.ImageUrl, m.IsVegetarian, m.IsAvailable))
            .ToListAsync();
    }

    public async Task<MenuItemDto> CreateItemAsync(UpsertMenuItemDto dto)
    {
        var entity = new MenuItem
        {
            CategoryId = dto.CategoryId,
            Name = dto.Name.Trim(),
            Description = dto.Description?.Trim(),
            Price = dto.Price,
            ImageUrl = dto.ImageUrl?.Trim(),
            IsVegetarian = dto.IsVegetarian,
            IsAvailable = dto.IsAvailable
        };

        _db.MenuItems.Add(entity);
        await _db.SaveChangesAsync();

        var category = await _db.MenuCategories.FindAsync(entity.CategoryId);
        return new MenuItemDto(
            entity.Id, entity.CategoryId, category?.Name ?? "", entity.Name,
            entity.Description, entity.Price, entity.ImageUrl, entity.IsVegetarian, entity.IsAvailable);
    }

    public async Task<bool> UpdateItemAsync(int id, UpsertMenuItemDto dto)
    {
        var entity = await _db.MenuItems.FindAsync(id);
        if (entity is null) return false;

        entity.CategoryId = dto.CategoryId;
        entity.Name = dto.Name.Trim();
        entity.Description = dto.Description?.Trim();
        entity.Price = dto.Price;
        entity.ImageUrl = dto.ImageUrl?.Trim();
        entity.IsVegetarian = dto.IsVegetarian;
        entity.IsAvailable = dto.IsAvailable;

        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteItemAsync(int id)
    {
        var entity = await _db.MenuItems.FindAsync(id);
        if (entity is null) return false;

        _db.MenuItems.Remove(entity);
        await _db.SaveChangesAsync();
        return true;
    }
}