using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RestoHub.BLL.DTOs;
using RestoHub.BLL.Services;

namespace RestoHub.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TablesController : ControllerBase
{
    private readonly TableService _tableService;

    public TablesController(TableService tableService) => _tableService = tableService;

    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await _tableService.GetAllAsync());

    [HttpGet("availability")]
    public async Task<IActionResult> GetAvailability(
        [FromQuery] DateOnly date,
        [FromQuery] TimeOnly timeSlot,
        [FromQuery] int partySize = 2) =>
        Ok(await _tableService.GetAvailableTablesAsync(date, timeSlot, partySize));

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] UpsertDiningTableDto dto) =>
        Ok(await _tableService.CreateAsync(dto));

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpsertDiningTableDto dto)
    {
        var updated = await _tableService.UpdateAsync(id, dto);
        return updated ? NoContent() : NotFound();
    }
}