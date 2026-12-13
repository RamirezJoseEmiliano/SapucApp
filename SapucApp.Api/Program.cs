using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using SapucApp.Data;
using SapucApp.Entities.Models;
using SapucApp.Services;
using SapucApp.Services.DTOs;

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

            // ===== OpenAPI / Swagger =====
            // AddOpenApi genera el documento /openapi/v1.json con todos los endpoints.
            // El "transformer" le agrega el esquema Bearer, para que Swagger UI muestre el botón Authorize.
            builder.Services.AddOpenApi(options =>
            {
                options.AddDocumentTransformer((document, context, cancellationToken) =>
                {
                    document.Components ??= new OpenApiComponents();
                    document.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();
                    document.Components.SecuritySchemes["Bearer"] = new OpenApiSecurityScheme
                    {
                        Type = SecuritySchemeType.Http,
                        Scheme = "bearer",
                        BearerFormat = "JWT",
                        Description = "Pegá el token que devuelve /api/auth/login (sin la palabra Bearer)."
                    };

                    // Le decimos a cada endpoint que use el esquema Bearer.
                    // Así Swagger UI manda el header "Authorization: Bearer <token>" en cada request.
                    foreach (var pathItem in document.Paths.Values)
                    {
                        if (pathItem.Operations is null)
                        {
                            continue;
                        }

                        foreach (var operation in pathItem.Operations.Values)
                        {
                            operation.Security ??= [];
                            operation.Security.Add(new OpenApiSecurityRequirement
                            {
                                [new OpenApiSecuritySchemeReference("Bearer", document)] = []
                            });
                        }
                    }

                    return Task.CompletedTask;
                });
            });

            // EnableRetryOnFailure: reintenta ante errores transitorios (por ejemplo, Azure SQL
            // "despertando" después de pausarse por inactividad en el plan gratuito).
            builder.Services.AddDbContext<AppDbContext>(options =>
                options.UseSqlServer(
                    builder.Configuration.GetConnectionString("DefaultConnection"),
                    sqlOptions => sqlOptions.EnableRetryOnFailure(
                        maxRetryCount: 5,
                        maxRetryDelay: TimeSpan.FromSeconds(10),
                        errorNumbersToAdd: null)));

            // ===== Identity =====
            // AddIdentityCore: usuarios + hash de contraseñas, sin cookies (usamos JWT).
            builder.Services
                .AddIdentityCore<Usuario>(options =>
                {
                    options.User.RequireUniqueEmail = true;

                    // Mismas reglas que ya validaba el DTO: mínimo 6 caracteres.
                    options.Password.RequiredLength = 6;
                    options.Password.RequireDigit = false;
                    options.Password.RequireLowercase = false;
                    options.Password.RequireUppercase = false;
                    options.Password.RequireNonAlphanumeric = false;
                })
                .AddRoles<IdentityRole<int>>()              // habilita roles (Turista, Prestador, Administrador)
                .AddEntityFrameworkStores<AppDbContext>()   // guarda usuarios y roles con nuestro DbContext
                .AddDefaultTokenProviders();                // tokens de un solo uso, como el del link para cambiar la contraseña

            // El link de "¿Olvidaste tu contraseña?" sirve 24 horas (lo dicen el mail y el front).
            builder.Services.Configure<DataProtectionTokenProviderOptions>(options =>
                options.TokenLifespan = AuthService.DuracionLinkContrasena);

            builder.Services.AddScoped<AuthService>();
            builder.Services.AddScoped<UsuarioService>();
            builder.Services.AddScoped<ServicioService>();
            builder.Services.AddScoped<ReservaService>();

            // ===== Mails =====
            // Si está configurado Smtp:User, los mails salen de verdad por SMTP (Gmail) con SmtpEmailSender.
            // Si no, se siguen escribiendo en la consola de la API (ConsoleEmailSender): así, a quien no
            // configuró el SMTP no se le rompe nada.
            // Host, Port y FromName están en appsettings.json. User y Password son secretos y NUNCA van en el repo:
            // en local se cargan con user-secrets y en Azure con variables de entorno (Smtp__User, Smtp__Password).
            // El link de los mails apunta a Frontend:Url (en desarrollo sale de launchSettings.json).
            var smtp = builder.Configuration.GetSection("Smtp");
            if (string.IsNullOrWhiteSpace(smtp["User"]))
            {
                builder.Services.AddScoped<IEmailSender, ConsoleEmailSender>();
            }
            else
            {
                builder.Services.Configure<SmtpOptions>(smtp);
                builder.Services.AddScoped<IEmailSender, SmtpEmailSender>();
            }

            // Los mails no se mandan durante el pedido HTTP: se dejan en ColaDeMails (una sola para toda
            // la API) y EnvioDeMailsEnSegundoPlano los manda después, así la respuesta no espera a Gmail.
            builder.Services.AddSingleton<ColaDeMails>();
            builder.Services.AddHostedService<EnvioDeMailsEnSegundoPlano>();

            // ===== CORS =====
            // Permite que el front (Next.js) llame a la API desde otro origen y mande cookies.
            // Con AllowCredentials no se puede usar AllowAnyOrigin: hay que listar los orígenes.
            var origenesFront = builder.Configuration.GetSection("Cors:Origenes").Get<string[]>()
                ?? ["http://localhost:3000"];

            builder.Services.AddCors(options =>
            {
                options.AddPolicy("Frontend", policy => policy
                    .WithOrigins(origenesFront)
                    .AllowAnyHeader()
                    .AllowAnyMethod()
                    .AllowCredentials());
            });

            // ===== JWT =====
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

            // Crea los roles y el admin si no existen.
            await DbInitializer.SeedAsync(app);

            // Swagger siempre visible (también en el deploy), para poder probar la API.
            app.MapOpenApi();
            // Swagger UI en /swagger, leyendo el documento que genera MapOpenApi.
            app.UseSwaggerUI(options =>
            {
                options.SwaggerEndpoint("/openapi/v1.json", "SapucApp API v1");
            });

            app.UseHttpsRedirection();
            app.UseCors("Frontend");      // antes de autenticación
            app.UseAuthentication();
            app.UseAuthorization();
            app.MapControllers();

            app.Run();
        }
    }
}