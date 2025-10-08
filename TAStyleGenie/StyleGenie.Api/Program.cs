using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using StyleGenie.Api.Author.Service;
using StyleGenie.Application;
using StyleGenie.Application.TryOn;
using StyleGenie.Infrastructure;
using StyleGenie.Infrastructure.Data.Models;
using StyleGenie.Infrastructure.Services;
using System.Text;
using TryOn.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// ==========================================================
// 🧩 1️⃣ DỊCH VỤ CƠ BẢN
// ==========================================================
builder.Services.AddControllers();
builder.Services.AddHttpClient<PayOSService>();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// ==========================================================
// 🧩 2️⃣ CẤU HÌNH SESSION
// ==========================================================
builder.Services.AddDistributedMemoryCache();
builder.Services.AddSession(options =>
{
    options.Cookie.HttpOnly = true;
    options.Cookie.IsEssential = true;
    options.IdleTimeout = TimeSpan.FromMinutes(30);
});

// ==========================================================
// 🧩 3️⃣ CORS – Cho phép frontend gọi API
// ==========================================================
builder.Services.AddCors(options =>
{
    options.AddPolicy("AppCors", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:5173",          // ✅ Local dev (Vite)
                "https://stylegenie.com.vn",      // ✅ Production domain (nếu có)
                "https://www.stylegenie.com.vn"
            )
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();                 // ✅ Cho phép gửi cookie/token
    });
});

// ==========================================================
// 🧩 4️⃣ APPLICATION & INFRASTRUCTURE
// ==========================================================
builder.Services.AddApplication()
                .AddInfrastructure(builder.Configuration);
builder.Services.AddScoped<ITryOnService, TryOnService>();
builder.Services.AddHostedService<CreditResetService>();
builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();
builder.Services.AddScoped<EmailService>();
builder.Services.AddScoped<EmailOtpService>();
builder.Services.AddScoped<
    StyleGenie.Application.Wallet.IWalletService,
    StyleGenie.Infrastructure.Persistence.EfWalletService
>();

// ==========================================================
// 🧩 5️⃣ JWT AUTHENTICATION
// ==========================================================
var jwtKey = builder.Configuration["Jwt:Key"] ?? "super-secret-key";
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "StyleGenie";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(opt =>
    {
        opt.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = false,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

// ==========================================================
// 🧩 6️⃣ AUTHORIZATION POLICIES
// ==========================================================
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", p => p.RequireClaim("role_id", "1"));
    options.AddPolicy("StaffOnly", p => p.RequireClaim("role_id", "2"));
    options.AddPolicy("UserOnly", p => p.RequireClaim("role_id", "3"));
    options.AddPolicy("StaffOrAdmin", p => p.RequireClaim("role_id", "1", "2"));
});

// ==========================================================
// 🧩 7️⃣ SWAGGER CONFIG
// ==========================================================
builder.Services.AddSwaggerGen(option =>
{
    option.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Title = "StyleGenie API",
        Version = "v1"
    });

    option.AddSecurityDefinition("Bearer", new Microsoft.OpenApi.Models.OpenApiSecurityScheme
    {
        In = Microsoft.OpenApi.Models.ParameterLocation.Header,
        Description = "Nhập token theo format: Bearer {token}",
        Name = "Authorization",
        Type = Microsoft.OpenApi.Models.SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    option.AddSecurityRequirement(new Microsoft.OpenApi.Models.OpenApiSecurityRequirement
    {
        {
            new Microsoft.OpenApi.Models.OpenApiSecurityScheme
            {
                Reference = new Microsoft.OpenApi.Models.OpenApiReference
                {
                    Type = Microsoft.OpenApi.Models.ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// ==========================================================
// 🧩 8️⃣ BUILD APP
// ==========================================================
var app = builder.Build();

// ==========================================================
// 🧩 9️⃣ MIDDLEWARE ORDER – cực kỳ quan trọng
// ==========================================================
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseStaticFiles();

// ✅ BẬT CORS TOÀN CỤC (phải đặt TRƯỚC Authentication)
app.UseCors("AppCors");

// ✅ JWT + Authorization
app.UseAuthentication();
app.UseAuthorization();

// ✅ BẬT SESSION
app.UseSession();

// ✅ MAP CONTROLLERS
app.MapControllers();

// ✅ RUN
app.Run();
