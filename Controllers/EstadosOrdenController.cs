using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.AspNetCore.Authorization;

namespace TallerMecanicoAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class EstadosOrdenController : ControllerBase
    {
        private readonly string _connectionString;

        public EstadosOrdenController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("TallerMecanicoConnection");
        }

        // GET: api/EstadosOrden
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    string query = @"
                        SELECT 
                            EstadoOrdenID,
                            Codigo,
                            Nombre,
                            ISNULL(Descripcion, '') AS Descripcion,
                            ISNULL(OrdenFlujo, 0) AS OrdenFlujo
                        FROM EstadosOrdenTrabajo
                        ORDER BY OrdenFlujo";

                    SqlCommand cmd = new SqlCommand(query, conn);

                    List<object> estados = new List<object>();

                    using (SqlDataReader reader = await cmd.ExecuteReaderAsync())
                    {
                        while (await reader.ReadAsync())
                        {
                            estados.Add(new
                            {
                                estadoOrdenID = reader.GetInt32(0),
                                codigo = reader.GetString(1),
                                nombre = reader.GetString(2),
                                descripcion = reader.GetString(3),
                                ordenFlujo = reader.GetInt32(4)
                            });
                        }
                    }

                    return Ok(estados);
                }
            }
            catch (SqlException sqlEx)
            {
                return StatusCode(500, new
                {
                    message = "Error de base de datos",
                    detail = sqlEx.Message,
                    error = "SQL Error"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Error del servidor",
                    detail = ex.Message,
                    stackTrace = ex.StackTrace
                });
            }
        }
    }
}
