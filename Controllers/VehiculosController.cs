using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.AspNetCore.Authorization;

namespace TallerMecanicoAPI.Controllers
{
	[ApiController]
	[Route("api/[controller]")]
	[Authorize]
	public class VehiculosController : ControllerBase
	{
		private readonly string _connectionString;

		public VehiculosController(IConfiguration configuration)
		{
			_connectionString = configuration.GetConnectionString("TallerMecanicoConnection");
		}

		// GET: api/Vehiculos?clienteID=5
		[HttpGet]
		public async Task<IActionResult> GetAll([FromQuery] int? clienteID = null, [FromQuery] string search = null)
		{
			try
			{
				using (SqlConnection conn = new SqlConnection(_connectionString))
				{
					await conn.OpenAsync();

					string query = @"
                        SELECT 
                            v.VehiculoID,
                            v.ClienteID,
                            v.Placa,
                            v.NumeroSerie,
                            v.Marca,
                            v.Modelo,
                            v.Anio,
                            v.Color,
                            v.TipoCombustible,
                            v.KilometrajeActual,
                            c.Nombre + ' ' + ISNULL(c.ApellidoPaterno, '') AS ClienteNombre
                        FROM Vehiculos v
                        INNER JOIN Clientes c ON v.ClienteID = c.ClienteID
                        WHERE 1=1";

					if (clienteID.HasValue)
					{
						query += " AND v.ClienteID = @ClienteID";
					}

					if (!string.IsNullOrEmpty(search))
					{
						query += " AND (v.Placa LIKE @Search OR v.Marca LIKE @Search OR v.Modelo LIKE @Search)";
					}

					query += " ORDER BY v.Placa";

					SqlCommand cmd = new SqlCommand(query, conn);

					if (clienteID.HasValue)
					{
						cmd.Parameters.AddWithValue("@ClienteID", clienteID.Value);
					}

					if (!string.IsNullOrEmpty(search))
					{
						cmd.Parameters.AddWithValue("@Search", "%" + search + "%");
					}

					List<object> vehiculos = new List<object>();

					using (SqlDataReader reader = await cmd.ExecuteReaderAsync())
					{
						while (await reader.ReadAsync())
						{
							vehiculos.Add(new
							{
								vehiculoID = reader.GetInt32(0),
								clienteID = reader.GetInt32(1),
								placa = reader.GetString(2),
								numeroSerie = reader.IsDBNull(3) ? null : reader.GetString(3),
								marca = reader.IsDBNull(4) ? null : reader.GetString(4),
								modelo = reader.IsDBNull(5) ? null : reader.GetString(5),
								anio = reader.IsDBNull(6) ? 0 : reader.GetInt32(6),
								color = reader.IsDBNull(7) ? null : reader.GetString(7),
								tipoCombustible = reader.IsDBNull(8) ? null : reader.GetString(8),
								kilometraje = reader.IsDBNull(9) ? 0 : reader.GetDecimal(9),
								clienteNombre = reader.GetString(10)
							});
						}
					}

					return Ok(vehiculos);
				}
			}
			catch (Exception ex)
			{
				return StatusCode(500, new { message = "Error del servidor: " + ex.Message });
			}
		}

		// GET: api/Vehiculos/5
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
                            v.VehiculoID,
                            v.ClienteID,
                            v.Placa,
                            v.NumeroSerie,
                            v.Marca,
                            v.Modelo,
                            v.Anio,
                            v.Color,
                            v.TipoCombustible,
                            v.KilometrajeActual
                        FROM Vehiculos v
                        WHERE v.VehiculoID = @Id";

					SqlCommand cmd = new SqlCommand(query, conn);
					cmd.Parameters.AddWithValue("@Id", id);

					using (SqlDataReader reader = await cmd.ExecuteReaderAsync())
					{
						if (await reader.ReadAsync())
						{
							var vehiculo = new
							{
								vehiculoID = reader.GetInt32(0),
								clienteID = reader.GetInt32(1),
								placa = reader.GetString(2),
								numeroSerie = reader.IsDBNull(3) ? null : reader.GetString(3),
								marca = reader.IsDBNull(4) ? null : reader.GetString(4),
								modelo = reader.IsDBNull(5) ? null : reader.GetString(5),
								anio = reader.IsDBNull(6) ? 0 : reader.GetInt32(6),
								color = reader.IsDBNull(7) ? null : reader.GetString(7),
								tipoCombustible = reader.IsDBNull(8) ? null : reader.GetString(8),
								kilometraje = reader.IsDBNull(9) ? 0 : reader.GetDecimal(9)
							};

							return Ok(vehiculo);
						}
						else
						{
							return NotFound(new { message = "Vehículo no encontrado" });
						}
					}
				}
			}
			catch (Exception ex)
			{
				return StatusCode(500, new { message = "Error del servidor: " + ex.Message });
			}
		}
	}
}
