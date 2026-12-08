using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using SapucApp.Api.Data;
using SapucApp.Api.DTOs;
using SapucApp.Api.Services;

namespace SapucApp.Api
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            builder.Services.AddControllers()
                .ConfigureApiBehaviorOptions(options =>
                {
                    options.InvalidModelStateResponseFactory = context =>
                    {
                        var errores = context.ModelState.Values
                            .SelectMany(v => v.Errors)
                            .Select(err => string.IsNullOrWhiteSpace(err.ErrorMessage)
                                ? "Error de formato en los datos enviados."
                                : err.ErrorMessage)
                            .ToList();

                        var response = new ErrorResponseDto
                        {
                            StatusCode = StatusCodes.Status400BadRequest,
                            Mensaje = "Datos de entrada inválidos.",
                            Errores = errores
                        };

                        return new BadRequestObjectResult(response);
                    };
                });

            builder.Services.AddOpenApi();

            builder.Services.AddDbContext<AppDbContext>(options =>
                options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

            builder.Services.AddScoped<AuthService>();

            var jwtKey = builder.Configuration["Jwt:Key"]
                ?? throw new InvalidOperationException("Falta configurar Jwt:Key.");
            if (Encoding.UTF8.GetByteCount(jwtKey) < 32)
            {
                throw new InvalidOperationException(
                    "Jwt:Key debe tener al menos 32 bytes UTF-8 para firmar tokens con HS256.");
            }

            var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "SapucApp.Api";
            var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "SapucApp.Frontend";

            builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                .AddJwtBearer(options =>
                {
                    options.MapInboundClaims = false;
                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuerSigningKey = true,
                        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
                        ValidateIssuer = true,
                        ValidIssuer = jwtIssuer,
                        ValidateAudience = true,
                        ValidAudience = jwtAudience,
                        ValidateLifetime = true,
                        ClockSkew = TimeSpan.FromMinutes(1),
                        NameClaimType = "sub",
                        RoleClaimType = "role"
                    };
                });

            builder.Services.AddAuthorization();

            var app = builder.Build();

            await DbInitializer.SeedAdminAsync(app);

            if (app.Environment.IsDevelopment())
            {
                app.MapOpenApi();
            }

            app.UseHttpsRedirection();
            app.UseAuthentication();
            app.UseAuthorization();
            app.MapControllers();

            app.Run();
        }
    }
}