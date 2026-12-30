namespace RestoHub.BLL.DTOs;

public record MenuCategoryDto(int Id, string Name, int DisplayOrder);

public record MenuItemDto(
    int Id,
    int CategoryId,
    string CategoryName,
    string Name,
    string? Description,
    decimal Price,
    string? ImageUrl,
    bool IsVegetarian,
    bool IsAvailable
);

public record UpsertMenuItemDto(
    int CategoryId,
    string Name,
    string? Description,
    decimal Price,
    string? ImageUrl,
    bool IsVegetarian,
    bool IsAvailable
);