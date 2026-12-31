using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using RestoHub.API.Hubs;
using RestoHub.BLL.DTOs;
using RestoHub.BLL.Services;

namespace RestoHub.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly OrderService _service;
    private readonly IHubContext<AdminAlertsHub> _hub;

    public OrdersController(OrderService service, IHubContext<AdminAlertsHub> hub)
    {
        _service = service;
        _hub = hub;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateOrderDto dto)
    {
        var (data, error) = await _service.CreateAsync(dto);
        if (error is not null)
            return BadRequest(new { message = error });

        await _hub.Clients.All.SendAsync("NewOrder", new
        {
            data!.OrderCode,
            data.GuestName,
            data.TotalAmount,
            itemCount = data.Items.Count,
            data.CreatedAt
        });

        return CreatedAtAction(nameof(Track), new { code = data.OrderCode }, data);
    }

    [HttpGet("track/{code}")]
    public async Task<IActionResult> Track(string code)
    {
        var result = await _service.TrackByCodeAsync(code);
        return result is null ? NotFound(new { message = "Order not found." }) : Ok(result);
    }

    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? status,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20) =>
        Ok(await _service.GetPagedAsync(status, page, pageSize));

    [Authorize(Roles = "Admin")]
    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateStatusDto dto)
    {
        var (ok, error) = await _service.UpdateStatusAsync(id, dto.Status);
        if (!ok)
            return error == "Order not found." ? NotFound(new { message = error }) : BadRequest(new { message = error });

        return NoContent();
    }
}