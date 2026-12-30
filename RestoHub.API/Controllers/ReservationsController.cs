using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RestoHub.BLL.DTOs;
using RestoHub.BLL.Services;

namespace RestoHub.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReservationsController : ControllerBase
{
    private readonly ReservationService _service;

    public ReservationsController(ReservationService service) => _service = service;

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateReservationDto dto)
    {
        var (data, error) = await _service.CreateAsync(dto);
        if (error is not null)
            return BadRequest(new { message = error });

        return CreatedAtAction(nameof(Track), new { code = data!.BookingCode }, data);
    }

    [HttpGet("track/{code}")]
    public async Task<IActionResult> Track(string code)
    {
        var result = await _service.TrackByCodeAsync(code);
        return result is null ? NotFound(new { message = "Reservation not found." }) : Ok(result);
    }

    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] DateOnly? date,
        [FromQuery] string? status,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20) =>
        Ok(await _service.GetPagedAsync(date, status, page, pageSize));

    [Authorize(Roles = "Admin")]
    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateStatusDto dto)
    {
        var (ok, error) = await _service.UpdateStatusAsync(id, dto.Status);
        if (!ok)
            return error == "Reservation not found." ? NotFound(new { message = error }) : BadRequest(new { message = error });

        return NoContent();
    }
}