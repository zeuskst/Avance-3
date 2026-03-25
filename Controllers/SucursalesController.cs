using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.AspNetCore.Authorization;

namespace TallerMecanicoAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize] 
    public class SucursalesController : ControllerBase
    {
        private readonly string _connectionString;

        public SucursalesController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("TallerMecanicoConnection");
        }

        // GET: api/Sucursales
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string search = null, [FromQuery] bool? activo = null, [FromQuery] bool? esMatriz = null)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    string query = @"
                        SELECT 
                            SucursalID, Codigo, NombreComercial, RazonSocial, EsMatriz,
                            Direccion, Ciudad, Estado, CodigoPostal, Telefono1, Telefono2,
                            Email, HorarioAtencion, FechaApertura, Activo
                        FROM Sucursales
                        WHERE 1=1";

                    if (!string.IsNullOrEmpty(search))
                    {
                        query += " AND (NombreComercial LIKE @Search OR Codigo LIKE @Search)";
                    }

                    if (activo.HasValue)
                    {
                        query += " AND Activo = @Activo";
                    }

                    if (esMatriz.HasValue)
                    {
                        query += " AND EsMatriz = @EsMatriz";
                    }

                    query += " ORDER BY EsMatriz DESC, NombreComercial";

                    SqlCommand cmd = new SqlCommand(query, conn);

                    if (!string.IsNullOrEmpty(search))
                    {
                        cmd.Parameters.AddWithValue("@Search", "%" + search + "%");
                    }

                    if (activo.HasValue)
                    {
                        cmd.Parameters.AddWithValue("@Activo", activo.Value);
                    }

                    if (esMatriz.HasValue)
                    {
                        cmd.Parameters.AddWithValue("@EsMatriz", esMatriz.Value);
                    }

                    List<object> sucursales = new List<object>();

                    using (SqlDataReader reader = await cmd.ExecuteReaderAsync())
                    {
                        while (await reader.ReadAsync())
                        {
                            sucursales.Add(new
                            {
                                sucursalID = reader.GetInt32(0),
                                codigo = reader.GetString(1),
                                nombreComercial = reader.GetString(2),
                                razonSocial = reader.IsDBNull(3) ? null : reader.GetString(3),
                                esMatriz = reader.GetBoolean(4),
                                direccion = reader.IsDBNull(5) ? null : reader.GetString(5),
                                ciudad = reader.IsDBNull(6) ? null : reader.GetString(6),
                                estado = reader.IsDBNull(7) ? null : reader.GetString(7),
                                codigoPostal = reader.IsDBNull(8) ? null : reader.GetString(8),
                                telefono1 = reader.IsDBNull(9) ? null : reader.GetString(9),
                                telefono2 = reader.IsDBNull(10) ? null : reader.GetString(10),
                                email = reader.IsDBNull(11) ? null : reader.GetString(11),
                                horarioAtencion = reader.IsDBNull(12) ? null : reader.GetString(12),
                                fechaApertura = reader.IsDBNull(13) ? (DateTime?)null : reader.GetDateTime(13),
                                activo = reader.GetBoolean(14)
                            });
                        }
                    }

                    return Ok(sucursales);
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error del servidor: " + ex.Message });
            }
        }

        // GET: api/Sucursales/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    string query = @"
                        SELECT 
                            SucursalID, Codigo, NombreComercial, RazonSocial, EsMatriz,
                            Direccion, Ciudad, Estado, CodigoPostal, Telefono1, Telefono2,
                            Email, HorarioAtencion, FechaApertura, Activo
                        FROM Sucursales
                        WHERE SucursalID = @Id";

                    SqlCommand cmd = new SqlCommand(query, conn);
                    cmd.Parameters.AddWithValue("@Id", id);

                    using (SqlDataReader reader = await cmd.ExecuteReaderAsync())
                    {
                        if (await reader.ReadAsync())
                        {
                            var sucursal = new
                            {
                                sucursalID = reader.GetInt32(0),
                                codigo = reader.GetString(1),
                                nombreComercial = reader.GetString(2),
                                razonSocial = reader.IsDBNull(3) ? null : reader.GetString(3),
                                esMatriz = reader.GetBoolean(4),
                                direccion = reader.IsDBNull(5) ? null : reader.GetString(5),
                                ciudad = reader.IsDBNull(6) ? null : reader.GetString(6),
                                estado = reader.IsDBNull(7) ? null : reader.GetString(7),
                                codigoPostal = reader.IsDBNull(8) ? null : reader.GetString(8),
                                telefono1 = reader.IsDBNull(9) ? null : reader.GetString(9),
                                telefono2 = reader.IsDBNull(10) ? null : reader.GetString(10),
                                email = reader.IsDBNull(11) ? null : reader.GetString(11),
                                horarioAtencion = reader.IsDBNull(12) ? null : reader.GetString(12),
                                fechaApertura = reader.IsDBNull(13) ? (DateTime?)null : reader.GetDateTime(13),
                                activo = reader.GetBoolean(14)
                            };

                            return Ok(sucursal);
                        }
                        else
                        {
                            return NotFound(new { message = "Sucursal no encontrada" });
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error del servidor: " + ex.Message });
            }
        }

        // POST: api/Sucursales
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] SucursalRequest sucursal)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    string query = @"
                        INSERT INTO Sucursales 
                            (Codigo, NombreComercial, RazonSocial, EsMatriz, Direccion, Ciudad, Estado, 
                             CodigoPostal, Telefono1, Telefono2, Email, HorarioAtencion, FechaApertura, Activo)
                        VALUES 
                            (@Codigo, @NombreComercial, @RazonSocial, @EsMatriz, @Direccion, @Ciudad, @Estado,
                             @CodigoPostal, @Telefono1, @Telefono2, @Email, @HorarioAtencion, @FechaApertura, @Activo);
                        SELECT SCOPE_IDENTITY();";

                    SqlCommand cmd = new SqlCommand(query, conn);
                    cmd.Parameters.AddWithValue("@Codigo", sucursal.Codigo);
                    cmd.Parameters.AddWithValue("@NombreComercial", sucursal.NombreComercial);
                    cmd.Parameters.AddWithValue("@RazonSocial", sucursal.RazonSocial ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@EsMatriz", sucursal.EsMatriz);
                    cmd.Parameters.AddWithValue("@Direccion", sucursal.Direccion ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Ciudad", sucursal.Ciudad ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Estado", sucursal.Estado ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@CodigoPostal", sucursal.CodigoPostal ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Telefono1", sucursal.Telefono1 ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Telefono2", sucursal.Telefono2 ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Email", sucursal.Email ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@HorarioAtencion", sucursal.HorarioAtencion ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@FechaApertura", sucursal.FechaApertura ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Activo", sucursal.Activo);

                    int id = Convert.ToInt32(await cmd.ExecuteScalarAsync());

                    return Ok(new { success = true, message = "Sucursal creada exitosamente", sucursalID = id });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error del servidor: " + ex.Message });
            }
        }

        // PUT: api/Sucursales/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] SucursalRequest sucursal)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    string query = @"
                        UPDATE Sucursales SET
                            Codigo = @Codigo,
                            NombreComercial = @NombreComercial,
                            RazonSocial = @RazonSocial,
                            EsMatriz = @EsMatriz,
                            Direccion = @Direccion,
                            Ciudad = @Ciudad,
                            Estado = @Estado,
                            CodigoPostal = @CodigoPostal,
                            Telefono1 = @Telefono1,
                            Telefono2 = @Telefono2,
                            Email = @Email,
                            HorarioAtencion = @HorarioAtencion,
                            FechaApertura = @FechaApertura,
                            Activo = @Activo,
                            FechaModificacion = GETDATE()
                        WHERE SucursalID = @Id";

                    SqlCommand cmd = new SqlCommand(query, conn);
                    cmd.Parameters.AddWithValue("@Id", id);
                    cmd.Parameters.AddWithValue("@Codigo", sucursal.Codigo);
                    cmd.Parameters.AddWithValue("@NombreComercial", sucursal.NombreComercial);
                    cmd.Parameters.AddWithValue("@RazonSocial", sucursal.RazonSocial ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@EsMatriz", sucursal.EsMatriz);
                    cmd.Parameters.AddWithValue("@Direccion", sucursal.Direccion ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Ciudad", sucursal.Ciudad ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Estado", sucursal.Estado ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@CodigoPostal", sucursal.CodigoPostal ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Telefono1", sucursal.Telefono1 ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Telefono2", sucursal.Telefono2 ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Email", sucursal.Email ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@HorarioAtencion", sucursal.HorarioAtencion ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@FechaApertura", sucursal.FechaApertura ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Activo", sucursal.Activo);

                    int rows = await cmd.ExecuteNonQueryAsync();

                    if (rows > 0)
                    {
                        return Ok(new { success = true, message = "Sucursal actualizada exitosamente" });
                    }
                    else
                    {
                        return NotFound(new { success = false, message = "Sucursal no encontrada" });
                    }
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error del servidor: " + ex.Message });
            }
        }

        // DELETE: api/Sucursales/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    string query = "DELETE FROM Sucursales WHERE SucursalID = @Id";

                    SqlCommand cmd = new SqlCommand(query, conn);
                    cmd.Parameters.AddWithValue("@Id", id);

                    int rows = await cmd.ExecuteNonQueryAsync();

                    if (rows > 0)
                    {
                        return Ok(new { success = true, message = "Sucursal eliminada exitosamente" });
                    }
                    else
                    {
                        return NotFound(new { success = false, message = "Sucursal no encontrada" });
                    }
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error del servidor: " + ex.Message });
            }
        }
    }

    // Modelo de Request
    public class SucursalRequest
    {
        public string Codigo { get; set; }
        public string NombreComercial { get; set; }
        public string RazonSocial { get; set; }
        public bool EsMatriz { get; set; }
        public string Direccion { get; set; }
        public string Ciudad { get; set; }
        public string Estado { get; set; }
        public string CodigoPostal { get; set; }
        public string Telefono1 { get; set; }
        public string Telefono2 { get; set; }
        public string Email { get; set; }
        public string HorarioAtencion { get; set; }
        public DateTime? FechaApertura { get; set; }
        public bool Activo { get; set; }
    }
}