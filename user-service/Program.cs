using UserService.OpenApi;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddUserServiceOpenApi();

var app = builder.Build();

app.UseUserServiceOpenApi();
app.MapControllers();

app.Run();
