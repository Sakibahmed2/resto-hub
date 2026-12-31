using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace RestoHub.API.Hubs;

[Authorize(Roles = "Admin")]
public class AdminAlertsHub : Hub
{
}