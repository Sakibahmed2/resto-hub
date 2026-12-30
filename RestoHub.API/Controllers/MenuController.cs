using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RestoHub.BLL.DTOs;
using RestoHub.BLL.Services;

namespace RestoHub.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MenuController : ControllerBase
{
    private readonly MenuService _menuService;

    public MenuController(MenuService menuService) => _menuService = menuService;

    [HttpGet("categories")]
    public async Task<IActionResult> GetCategories() =>
        Ok(await _menuService.GetCategoriesAsync());

    [HttpGet]
    public async Task<IActionResult> GetMenu(
        [FromQuery] int? categoryId,
        [FromQuery] bool? isVegetarian,
        [FromQuery] string? search,
        [FromQuery] bool includeUnavailable = false) =>
        Ok(await _menuService.GetMenuAsync(categoryId, isVegetarian, search, includeUnavailable));

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] UpsertMenuItemDto dto)
    {
        var created = await _menuService.CreateItemAsync(dto);
        return CreatedAtAction(nameof(GetMenu), new { id = created.Id }, created);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpsertMenuItemDto dto)
    {
        var updated = await _menuService.UpdateItemAsync(id, dto);
        return updated ? NoContent() : NotFound();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _menuService.DeleteItemAsync(id);
        return deleted ? NoContent() : NotFound();
    }
}