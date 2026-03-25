using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using System.Security.Cryptography;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace TallerMecanicoAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly string _connectionString;
        private readonly IConfiguration _configuration;

        public AuthController(IConfiguration configuration)
        {
            _configuration = configuration;
            _connectionString = configuration.GetConnectionString("TallerMecanicoConnection");
        }

       
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            try
            {
               
                if (string.IsNullOrEmpty(request.Username) || string.IsNullOrEmpty(request.Password))
                {
                    return BadRequest(new { success = false, message = "Usuario y contraseña son requeridos" });
                }

                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                   
                    string query = @"
                        SELECT 
                            u.UsuarioID,
                            u.Username,
                            u.PasswordHash,
                            u.Email,
                            u.Rol,
                            u.SucursalID,
                            u.ClienteID,
                            u.EmpleadoID,
                            u.Activo,
                            u.IntentosLoginFallidos,
                            s.NombreComercial as NombreSucursal,
                            CASE 
                                WHEN u.EmpleadoID IS NOT NULL THEN e.Nombre + ' ' + ISNULL(e.ApellidoPaterno, '')
                                WHEN u.ClienteID IS NOT NULL THEN c.Nombre + ' ' + ISNULL(c.ApellidoPaterno, '')
                                ELSE u.Username
                            END as NombreCompleto
                        FROM Usuarios u
                        LEFT JOIN Sucursales s ON u.SucursalID = s.SucursalID
                        LEFT JOIN Empleados e ON u.EmpleadoID = e.EmpleadoID
                        LEFT JOIN Clientes c ON u.ClienteID = c.ClienteID
                        WHERE u.Username = @Username AND u.Activo = 1";

                    SqlCommand cmd = new SqlCommand(query, conn);
                    cmd.Parameters.AddWithValue("@Username", request.Username);

                    SqlDataReader reader = await cmd.ExecuteReaderAsync();

                    if (!await reader.ReadAsync())
                    {
                        return Unauthorized(new { success = false, message = "Usuario o contraseña incorrectos" });
                    }

                    
                    int intentosFallidos = reader.GetInt32(reader.GetOrdinal("IntentosLoginFallidos"));
                    if (intentosFallidos >= 5)
                    {
                        return Unauthorized(new { success = false, message = "Cuenta bloqueada por múltiples intentos fallidos. Contacte al administrador." });
                    }

                   
                    int usuarioID = reader.GetInt32(reader.GetOrdinal("UsuarioID"));
                    string passwordHash = reader.GetString(reader.GetOrdinal("PasswordHash"));
                    string email = reader.GetString(reader.GetOrdinal("Email"));
                    string rol = reader.GetString(reader.GetOrdinal("Rol"));
                    int? sucursalID = reader.IsDBNull(reader.GetOrdinal("SucursalID")) ? null : reader.GetInt32(reader.GetOrdinal("SucursalID"));
                    string nombreSucursal = reader.IsDBNull(reader.GetOrdinal("NombreSucursal")) ? null : reader.GetString(reader.GetOrdinal("NombreSucursal"));
                    string nombreCompleto = reader.GetString(reader.GetOrdinal("NombreCompleto"));

                    reader.Close();

                    
                    string passwordHashCalculado = HashPassword(request.Password);

                    if (passwordHash != passwordHashCalculado)
                    {
                        
                        string updateQuery = "UPDATE Usuarios SET IntentosLoginFallidos = IntentosLoginFallidos + 1 WHERE UsuarioID = @UsuarioID";
                        SqlCommand updateCmd = new SqlCommand(updateQuery, conn);
                        updateCmd.Parameters.AddWithValue("@UsuarioID", usuarioID);
                        await updateCmd.ExecuteNonQueryAsync();

                        return Unauthorized(new { success = false, message = "Usuario o contraseña incorrectos" });
                    }

                    
                    string successQuery = @"
                        UPDATE Usuarios 
                        SET IntentosLoginFallidos = 0, 
                            UltimoAcceso = GETDATE() 
                        WHERE UsuarioID = @UsuarioID";

                    SqlCommand successCmd = new SqlCommand(successQuery, conn);
                    successCmd.Parameters.AddWithValue("@UsuarioID", usuarioID);
                    await successCmd.ExecuteNonQueryAsync();

                    
                    string token = GenerateJwtToken(usuarioID, request.Username, rol);

                 
                    await RegistrarAuditoria(conn, usuarioID, "LOGIN", "Usuarios", usuarioID, null, null, Request.HttpContext.Connection.RemoteIpAddress?.ToString());

                   
                    return Ok(new
                    {
                        success = true,
                        message = "Login exitoso",
                        token = token,
                        usuario = new
                        {
                            usuarioID = usuarioID,
                            username = request.Username,
                            email = email,
                            rol = rol,
                            nombreCompleto = nombreCompleto,
                            sucursalID = sucursalID,
                            nombreSucursal = nombreSucursal
                        }
                    });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error del servidor: " + ex.Message });
            }
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    
                    string checkQuery = "SELECT COUNT(*) FROM Usuarios WHERE Username = @Username OR Email = @Email";
                    SqlCommand checkCmd = new SqlCommand(checkQuery, conn);
                    checkCmd.Parameters.AddWithValue("@Username", request.Username);
                    checkCmd.Parameters.AddWithValue("@Email", request.Email);

                    int count = (int)await checkCmd.ExecuteScalarAsync();
                    if (count > 0)
                    {
                        return BadRequest(new { success = false, message = "El usuario o email ya existe" });
                    }

                    
                    string passwordHash = HashPassword(request.Password);

                    
                    string insertQuery = @"
                        INSERT INTO Usuarios (Username, PasswordHash, Email, Rol, SucursalID, EmpleadoID, ClienteID, Activo)
                        VALUES (@Username, @PasswordHash, @Email, @Rol, @SucursalID, @EmpleadoID, @ClienteID, 1);
                        SELECT SCOPE_IDENTITY();";

                    SqlCommand insertCmd = new SqlCommand(insertQuery, conn);
                    insertCmd.Parameters.AddWithValue("@Username", request.Username);
                    insertCmd.Parameters.AddWithValue("@PasswordHash", passwordHash);
                    insertCmd.Parameters.AddWithValue("@Email", request.Email);
                    insertCmd.Parameters.AddWithValue("@Rol", request.Rol);
                    insertCmd.Parameters.AddWithValue("@SucursalID", (object)request.SucursalID ?? DBNull.Value);
                    insertCmd.Parameters.AddWithValue("@EmpleadoID", (object)request.EmpleadoID ?? DBNull.Value);
                    insertCmd.Parameters.AddWithValue("@ClienteID", (object)request.ClienteID ?? DBNull.Value);

                    int usuarioID = Convert.ToInt32(await insertCmd.ExecuteScalarAsync());

                    return Ok(new
                    {
                        success = true,
                        message = "Usuario registrado exitosamente",
                        usuarioID = usuarioID
                    });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error del servidor: " + ex.Message });
            }
        }

 
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                   
                    string checkQuery = "SELECT PasswordHash FROM Usuarios WHERE UsuarioID = @UsuarioID";
                    SqlCommand checkCmd = new SqlCommand(checkQuery, conn);
                    checkCmd.Parameters.AddWithValue("@UsuarioID", request.UsuarioID);

                    string currentHash = (string)await checkCmd.ExecuteScalarAsync();
                    string currentHashCalculado = HashPassword(request.CurrentPassword);

                    if (currentHash != currentHashCalculado)
                    {
                        return BadRequest(new { success = false, message = "Contraseña actual incorrecta" });
                    }

                    
                    string newHash = HashPassword(request.NewPassword);
                    string updateQuery = "UPDATE Usuarios SET PasswordHash = @NewHash WHERE UsuarioID = @UsuarioID";
                    SqlCommand updateCmd = new SqlCommand(updateQuery, conn);
                    updateCmd.Parameters.AddWithValue("@NewHash", newHash);
                    updateCmd.Parameters.AddWithValue("@UsuarioID", request.UsuarioID);

                    await updateCmd.ExecuteNonQueryAsync();

                    return Ok(new { success = true, message = "Contraseña actualizada exitosamente" });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error del servidor: " + ex.Message });
            }
        }

        

        private string HashPassword(string password)
        {
            using (SHA256 sha256 = SHA256.Create())
            {
                byte[] bytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
                StringBuilder builder = new StringBuilder();
                foreach (byte b in bytes)
                {
                    builder.Append(b.ToString("x2"));
                }
                return builder.ToString();
            }
        }

        private string GenerateJwtToken(int usuarioID, string username, string rol)
        {
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, usuarioID.ToString()),
                new Claim(ClaimTypes.Name, username),
                new Claim(ClaimTypes.Role, rol),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddHours(8),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        private async Task RegistrarAuditoria(SqlConnection conn, int usuarioID, string accion, string tabla, int? registroID, string valoresAnteriores, string valoresNuevos, string direccionIP)
        {
            try
            {
                string query = @"
                    INSERT INTO AuditoriaAcciones (UsuarioID, Accion, Tabla, RegistroID, ValoresAnteriores, ValoresNuevos, DireccionIP)
                    VALUES (@UsuarioID, @Accion, @Tabla, @RegistroID, @ValoresAnteriores, @ValoresNuevos, @DireccionIP)";

                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@UsuarioID", usuarioID);
                cmd.Parameters.AddWithValue("@Accion", accion);
                cmd.Parameters.AddWithValue("@Tabla", tabla ?? (object)DBNull.Value);
                cmd.Parameters.AddWithValue("@RegistroID", registroID ?? (object)DBNull.Value);
                cmd.Parameters.AddWithValue("@ValoresAnteriores", valoresAnteriores ?? (object)DBNull.Value);
                cmd.Parameters.AddWithValue("@ValoresNuevos", valoresNuevos ?? (object)DBNull.Value);
                cmd.Parameters.AddWithValue("@DireccionIP", direccionIP ?? (object)DBNull.Value);

                await cmd.ExecuteNonQueryAsync();
            }
            catch
            {
              
            }
        }
    }

   

    public class LoginRequest
    {
        public string Username { get; set; }
        public string Password { get; set; }
    }

    public class RegisterRequest
    {
        public string Username { get; set; }
        public string Password { get; set; }
        public string Email { get; set; }
        public string Rol { get; set; }
        public int? SucursalID { get; set; }
        public int? EmpleadoID { get; set; }
        public int? ClienteID { get; set; }
    }

    public class ChangePasswordRequest
    {
        public int UsuarioID { get; set; }
        public string CurrentPassword { get; set; }
        public string NewPassword { get; set; }
    }
}
