namespace RestoHub.BLL.DTOs;

public record DiningTableDto(
    int Id,
    string TableNumber,
    int Capacity,
    string LocationZone,
    bool IsActive
);

public record UpsertDiningTableDto(
    string TableNumber,
    int Capacity,
    string LocationZone,
    bool IsActive
);