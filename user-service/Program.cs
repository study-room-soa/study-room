using UserService.Auth;
using UserService.Clients;
using UserService.Data;
using UserService.Errors;
using UserService.Heartbeat;
using UserService.Logging;
using UserService.OpenApi;
using UserService.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddUserServiceOpenApi();
builder.Services.AddUserServiceLogging(builder.Configuration);
builder.Services.AddUserServiceErrors();
builder.Services.AddUserDatabase(builder.Configuration);
builder.Services.AddUserServiceJwt(builder.Configuration);
builder.Services.AddUserServiceClients(builder.Configuration);
builder.Services.AddUserServiceHeartbeat(builder.Configuration);
builder.Services.AddScoped<IUsersService, UsersService>();

var app = builder.Build();

app.UseUserServiceLogging();
app.UseUserServiceErrors();
app.EnsureUserDatabaseCreated();
app.UseUserServiceOpenApi();
app.UseUserServiceJwt();
app.MapControllers();

app.Run();
