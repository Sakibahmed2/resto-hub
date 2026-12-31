using System.ComponentModel.DataAnnotations;

namespace RestoHub.BLL.DTOs;

public record CreateOrderItemDto(
    [Range(1, int.MaxValue, ErrorMessage = "Invalid menu item ID.")]
    int MenuItemId,

    [Range(1, 50, ErrorMessage = "Quantity must be between 1 and 50.")]
    int Quantity
);

public record CreateOrderDto(
    [Required, StringLength(100, MinimumLength = 2, ErrorMessage = "Guest name must be between 2 and 100 characters.")]
    string GuestName,

    [Required, Phone(ErrorMessage = "Please provide a valid phone number."), StringLength(25, MinimumLength = 7)]
    string GuestPhone,

    int? DiningTableId,

    [Required, MinLength(1, ErrorMessage = "Order must contain at least one item.")]
    List<CreateOrderItemDto> Items
);

public record OrderItemDto(
    int MenuItemId,
    string MenuItemName,
    int Quantity,
    decimal UnitPrice,
    decimal LineTotal
);

public record OrderDto(
    int Id,
    string OrderCode,
    string GuestName,
    string GuestPhone,
    int? DiningTableId,
    string? TableNumber,
    decimal TotalAmount,
    string Status,
    DateTime CreatedAt,
    List<OrderItemDto> Items
);