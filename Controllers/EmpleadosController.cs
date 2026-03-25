using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.AspNetCore.Authorization;

namespace TallerMecanicoAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class EmpleadosController : ControllerBase
    {
        private readonly string _connectionString;

        public EmpleadosController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("TallerMecanicoConnection");
        }

        // GET: api/Empleados
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string cargo = null, [FromQuery] int? sucursalID = null)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    string query = @"
                        SELECT 
                            e.EmpleadoID,
                            e.NumeroEmpleado,
                            e.Nombre,
                            e.ApellidoPaterno,
                            e.ApellidoMaterno,
                            e.Cargo,
                            e.Telefono,
                            e.Email,
                            e.FechaContratacion,
                            e.Salario,
                            e.SucursalID,
                            s.NombreComercial AS SucursalNombre,
                            e.Activo
                        FROM Empleados e
                        INNER JOIN Sucursales s ON e.SucursalID = s.SucursalID
                        WHERE 1=1";

                    if (!string.IsNullOrEmpty(cargo))
                    {
                        query += " AND e.Cargo LIKE @Cargo";
                    }

                    if (sucursalID.HasValue)
                    {
                        query += " AND e.SucursalID = @SucursalID";
                    }

                    query += " ORDER BY e.Nombre, e.ApellidoPaterno";

                    SqlCommand cmd = new SqlCommand(query, conn);

                    if (!string.IsNullOrEmpty(cargo))
                    {
                        cmd.Parameters.AddWithValue("@Cargo", "%" + cargo + "%");
                    }

                    if (sucursalID.HasValue)
                    {
                        cmd.Parameters.AddWithValue("@SucursalID", sucursalID.Value);
                    }

                    List<object> empleados = new List<object>();

                    using (SqlDataReader reader = await cmd.ExecuteReaderAsync())
                    {
                        while (await reader.ReadAsync())
                        {
                            empleados.Add(new
                            {
                                empleadoID = reader.GetInt32(0),
                                numeroEmpleado = reader.GetString(1),
                                nombre = reader.GetString(2),
                                apellidoPaterno = reader.IsDBNull(3) ? null : reader.GetString(3),
                                apellidoMaterno = reader.IsDBNull(4) ? null : reader.GetString(4),
                                cargo = reader.GetString(5),
                                telefono = reader.IsDBNull(6) ? null : reader.GetString(6),
                                email = reader.IsDBNull(7) ? null : reader.GetString(7),
                                fechaContratacion = reader.GetDateTime(8),
                                salario = reader.IsDBNull(9) ? 0 : reader.GetDecimal(9),
                                sucursalID = reader.GetInt32(10),
                                sucursalNombre = reader.GetString(11),
                                activo = reader.GetBoolean(12)
                            });
                        }
                    }

                    return Ok(empleados);
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error del servidor: " + ex.Message });
            }
        }
    }
}
