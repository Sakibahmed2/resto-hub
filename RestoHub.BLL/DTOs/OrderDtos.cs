namespace RestoHub.BLL.DTOs;

public record CreateOrderItemDto(int MenuItemId, int Quantity);

public record CreateOrderDto(
    string GuestName,
    string GuestPhone,
    int? DiningTableId,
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