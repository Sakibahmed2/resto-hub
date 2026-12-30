using Microsoft.AspNetCore.Mvc;

namespace RestoHub.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    [HttpGet]
    public IActionResult Get()
    {
        return Ok(new
        {
            status = "Healthy",
            service = "RestoHub API",
            version = "v0.1",
            timestamp = DateTime.UtcNow
        });
    }
}