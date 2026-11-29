using UserService.Data;
using UserService.OpenApi;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddUserServiceOpenApi();
builder.Services.AddUserDatabase(builder.Configuration);

var app = builder.Build();

app.EnsureUserDatabaseCreated();
app.UseUserServiceOpenApi();
app.MapControllers();

app.Run();
