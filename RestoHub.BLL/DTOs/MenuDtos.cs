using System.ComponentModel.DataAnnotations;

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
    [Required, Range(1, int.MaxValue, ErrorMessage = "A valid category is required.")]
    int CategoryId,

    [Required, StringLength(150, MinimumLength = 2, ErrorMessage = "Name must be between 2 and 150 characters.")]
    string Name,

    [StringLength(500, ErrorMessage = "Description cannot exceed 500 characters.")]
    string? Description,

    [Range(0.01, 10000, ErrorMessage = "Price must be between 0.01 and 10,000.")]
    decimal Price,

    [Url(ErrorMessage = "ImageUrl must be a valid URL."), StringLength(300)]
    string? ImageUrl,

    bool IsVegetarian,
    bool IsAvailable
);