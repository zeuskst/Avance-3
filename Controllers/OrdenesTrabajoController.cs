using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.AspNetCore.Authorization;

namespace TallerMecanicoAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class OrdenesTrabajoController : ControllerBase
    {
        private readonly string _connectionString;

        public OrdenesTrabajoController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("TallerMecanicoConnection");
        }

        // GET: api/OrdenesTrabajo
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] int? sucursalID = null, [FromQuery] int? estadoOrdenID = null)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    string query = @"
                        SELECT 
                            ot.OrdenTrabajoID,                    -- 0
                            ot.NumeroOrden,                       -- 1
                            ot.FechaIngreso,                      -- 2
                            ot.FechaEstimadaEntrega,              -- 3
                            ot.FechaEntregaReal,                  -- 4
                            ot.KilometrajeIngreso,                -- 5
                            ot.DescripcionProblema,               -- 6
                            ot.DiagnosticoInicial,                -- 7
                            ot.CostoEstimadoServicios,            -- 8
                            ot.CostoEstimadoRepuestos,            -- 9
                            ot.CostoEstimadoTotal,                -- 10
                            ot.SucursalID,                        -- 11
                            ot.ClienteID,                         -- 12
                            ot.VehiculoID,                        -- 13
                            ot.EstadoOrdenID,                     -- 14
                            ot.MecanicoAsignadoID,                -- 15
                            ot.AsesorID,                          -- 16
                            s.NombreComercial,                    -- 17
                            c.Nombre + ' ' + ISNULL(c.ApellidoPaterno, ''),  -- 18
                            c.Telefono,                           -- 19
                            v.Placa,                              -- 20
                            v.Marca,                              -- 21
                            v.Modelo,                             -- 22
                            e.Codigo,                             -- 23
                            e.Nombre,                             -- 24
                            CASE WHEN m.EmpleadoID IS NOT NULL THEN m.Nombre + ' ' + ISNULL(m.ApellidoPaterno, '') ELSE NULL END,  -- 25
                            CASE WHEN a.EmpleadoID IS NOT NULL THEN a.Nombre + ' ' + ISNULL(a.ApellidoPaterno, '') ELSE NULL END   -- 26
                        FROM OrdenesTrabajo ot
                        INNER JOIN Sucursales s ON ot.SucursalID = s.SucursalID
                        INNER JOIN Clientes c ON ot.ClienteID = c.ClienteID
                        INNER JOIN Vehiculos v ON ot.VehiculoID = v.VehiculoID
                        INNER JOIN EstadosOrdenTrabajo e ON ot.EstadoOrdenID = e.EstadoOrdenID
                        LEFT JOIN Empleados m ON ot.MecanicoAsignadoID = m.EmpleadoID
                        LEFT JOIN Empleados a ON ot.AsesorID = a.EmpleadoID
                        WHERE 1=1";

                    if (sucursalID.HasValue)
                    {
                        query += " AND ot.SucursalID = @SucursalID";
                    }

                    if (estadoOrdenID.HasValue)
                    {
                        query += " AND ot.EstadoOrdenID = @EstadoOrdenID";
                    }

                    query += " ORDER BY ot.FechaIngreso DESC";

                    SqlCommand cmd = new SqlCommand(query, conn);

                    if (sucursalID.HasValue)
                    {
                        cmd.Parameters.AddWithValue("@SucursalID", sucursalID.Value);
                    }

                    if (estadoOrdenID.HasValue)
                    {
                        cmd.Parameters.AddWithValue("@EstadoOrdenID", estadoOrdenID.Value);
                    }

                    List<object> ordenes = new List<object>();

                    using (SqlDataReader reader = await cmd.ExecuteReaderAsync())
                    {
                        while (await reader.ReadAsync())
                        {
                            ordenes.Add(new
                            {
                                ordenTrabajoID = reader.GetInt32(0),
                                numeroOrden = reader.GetString(1),
                                fechaIngreso = reader.GetDateTime(2),
                                fechaEstimadaEntrega = reader.IsDBNull(3) ? (DateTime?)null : reader.GetDateTime(3),
                                fechaEntregaReal = reader.IsDBNull(4) ? (DateTime?)null : reader.GetDateTime(4),
                                kilometrajeIngreso = reader.GetDecimal(5),
                                descripcionProblema = reader.GetString(6),
                                diagnosticoInicial = reader.IsDBNull(7) ? null : reader.GetString(7),
                                costoEstimadoServicios = reader.IsDBNull(8) ? 0m : reader.GetDecimal(8),
                                costoEstimadoRepuestos = reader.IsDBNull(9) ? 0m : reader.GetDecimal(9),
                                costoEstimadoTotal = reader.IsDBNull(10) ? 0m : reader.GetDecimal(10),
                                sucursalID = reader.GetInt32(11),
                                clienteID = reader.GetInt32(12),
                                vehiculoID = reader.GetInt32(13),
                                estadoOrdenID = reader.GetInt32(14),
                                mecanicoAsignadoID = reader.IsDBNull(15) ? (int?)null : reader.GetInt32(15),
                                asesorID = reader.IsDBNull(16) ? (int?)null : reader.GetInt32(16),
                                sucursalNombre = reader.GetString(17),
                                clienteNombre = reader.GetString(18),
                                clienteTelefono = reader.IsDBNull(19) ? null : reader.GetString(19),
                                vehiculoPlaca = reader.GetString(20),
                                vehiculoMarca = reader.IsDBNull(21) ? null : reader.GetString(21),
                                vehiculoModelo = reader.IsDBNull(22) ? null : reader.GetString(22),
                                estadoCodigo = reader.GetString(23),
                                estadoNombre = reader.GetString(24),
                                mecanicoNombre = reader.IsDBNull(25) ? null : reader.GetString(25),
                                asesorNombre = reader.IsDBNull(26) ? null : reader.GetString(26)
                            });
                        }
                    }

                    return Ok(ordenes);
                }
            }
            catch (SqlException sqlEx)
            {
                return StatusCode(500, new
                {
                    message = "Error de base de datos",
                    detail = sqlEx.Message,
                    error = sqlEx.ToString()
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

        // GET: api/OrdenesTrabajo/5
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
                            ot.OrdenTrabajoID,
                            ot.NumeroOrden,
                            ot.FechaIngreso,
                            ot.FechaEstimadaEntrega,
                            ot.FechaEntregaReal,
                            ot.KilometrajeIngreso,
                            ot.DescripcionProblema,
                            ot.DiagnosticoInicial,
                            ot.SucursalID,
                            ot.ClienteID,
                            ot.VehiculoID,
                            ot.EstadoOrdenID,
                            ot.MecanicoAsignadoID,
                            ot.AsesorID
                        FROM OrdenesTrabajo ot
                        WHERE ot.OrdenTrabajoID = @Id";

                    SqlCommand cmd = new SqlCommand(query, conn);
                    cmd.Parameters.AddWithValue("@Id", id);

                    using (SqlDataReader reader = await cmd.ExecuteReaderAsync())
                    {
                        if (await reader.ReadAsync())
                        {
                            var orden = new
                            {
                                ordenTrabajoID = reader.GetInt32(0),
                                numeroOrden = reader.GetString(1),
                                fechaIngreso = reader.GetDateTime(2),
                                fechaEstimadaEntrega = reader.IsDBNull(3) ? (DateTime?)null : reader.GetDateTime(3),
                                fechaEntregaReal = reader.IsDBNull(4) ? (DateTime?)null : reader.GetDateTime(4),
                                kilometrajeIngreso = reader.GetDecimal(5),
                                descripcionProblema = reader.GetString(6),
                                diagnosticoInicial = reader.IsDBNull(7) ? null : reader.GetString(7),
                                sucursalID = reader.GetInt32(8),
                                clienteID = reader.GetInt32(9),
                                vehiculoID = reader.GetInt32(10),
                                estadoOrdenID = reader.GetInt32(11),
                                mecanicoAsignadoID = reader.IsDBNull(12) ? (int?)null : reader.GetInt32(12),
                                asesorID = reader.IsDBNull(13) ? (int?)null : reader.GetInt32(13)
                            };

                            return Ok(orden);
                        }
                        else
                        {
                            return NotFound(new { message = "Orden no encontrada" });
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error del servidor: " + ex.Message });
            }
        }

        // GET: api/OrdenesTrabajo/Estadisticas
        [HttpGet("Estadisticas")]
        public async Task<IActionResult> GetEstadisticas()
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    string query = @"
                        DECLARE @EstadoRecibida INT = (SELECT EstadoOrdenID FROM EstadosOrdenTrabajo WHERE Codigo = 'RECIBIDA');
                        DECLARE @EstadoDiagnostico INT = (SELECT EstadoOrdenID FROM EstadosOrdenTrabajo WHERE Codigo = 'DIAGNOSTICO');
                        DECLARE @EstadoReparacion INT = (SELECT EstadoOrdenID FROM EstadosOrdenTrabajo WHERE Codigo = 'REPARACION');
                        DECLARE @EstadoCompletada INT = (SELECT EstadoOrdenID FROM EstadosOrdenTrabajo WHERE Codigo = 'COMPLETADA');

                        SELECT 
                            (SELECT COUNT(*) FROM OrdenesTrabajo WHERE EstadoOrdenID IN (@EstadoRecibida, @EstadoDiagnostico)) AS EnProceso,
                            (SELECT COUNT(*) FROM OrdenesTrabajo WHERE EstadoOrdenID = @EstadoReparacion) AS EnReparacion,
                            (SELECT COUNT(*) FROM OrdenesTrabajo WHERE EstadoOrdenID = @EstadoCompletada AND CAST(FechaEntregaReal AS DATE) = CAST(GETDATE() AS DATE)) AS CompletadasHoy,
                            (SELECT COUNT(*) FROM OrdenesTrabajo WHERE FechaEstimadaEntrega < GETDATE() AND EstadoOrdenID NOT IN (@EstadoCompletada, (SELECT EstadoOrdenID FROM EstadosOrdenTrabajo WHERE Codigo = 'ENTREGADA'))) AS Retrasadas";

                    SqlCommand cmd = new SqlCommand(query, conn);

                    using (SqlDataReader reader = await cmd.ExecuteReaderAsync())
                    {
                        if (await reader.ReadAsync())
                        {
                            var stats = new
                            {
                                enProceso = reader.GetInt32(0),
                                enReparacion = reader.GetInt32(1),
                                completadasHoy = reader.GetInt32(2),
                                retrasadas = reader.GetInt32(3)
                            };

                            return Ok(stats);
                        }
                    }

                    return Ok(new { enProceso = 0, enReparacion = 0, completadasHoy = 0, retrasadas = 0 });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error del servidor: " + ex.Message });
            }
        }

        // POST: api/OrdenesTrabajo
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] OrdenTrabajoRequest orden)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    SqlCommand cmd = new SqlCommand("sp_CrearOrdenTrabajo", conn);
                    cmd.CommandType = System.Data.CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@SucursalID", orden.SucursalID);
                    cmd.Parameters.AddWithValue("@ClienteID", orden.ClienteID);
                    cmd.Parameters.AddWithValue("@VehiculoID", orden.VehiculoID);
                    cmd.Parameters.AddWithValue("@FechaIngreso", orden.FechaIngreso);
                    cmd.Parameters.AddWithValue("@FechaEstimadaEntrega", orden.FechaEstimadaEntrega ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@KilometrajeIngreso", orden.KilometrajeIngreso);
                    cmd.Parameters.AddWithValue("@DescripcionProblema", orden.DescripcionProblema);
                    cmd.Parameters.AddWithValue("@DiagnosticoInicial", orden.DiagnosticoInicial ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@EstadoOrdenID", orden.EstadoOrdenID);
                    cmd.Parameters.AddWithValue("@MecanicoAsignadoID", orden.MecanicoAsignadoID ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@AsesorID", orden.AsesorID ?? (object)DBNull.Value);

                    SqlParameter outputParam = new SqlParameter("@OrdenTrabajoID", System.Data.SqlDbType.Int)
                    {
                        Direction = System.Data.ParameterDirection.Output
                    };
                    cmd.Parameters.Add(outputParam);

                    await cmd.ExecuteNonQueryAsync();

                    int ordenId = (int)outputParam.Value;

                    return Ok(new { success = true, ordenTrabajoID = ordenId, message = "Orden creada exitosamente" });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error del servidor: " + ex.Message });
            }
        }

        // PUT: api/OrdenesTrabajo/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] OrdenTrabajoRequest orden)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    string query = @"
                        UPDATE OrdenesTrabajo SET
                            SucursalID = @SucursalID,
                            ClienteID = @ClienteID,
                            VehiculoID = @VehiculoID,
                            FechaIngreso = @FechaIngreso,
                            FechaEstimadaEntrega = @FechaEstimadaEntrega,
                            KilometrajeIngreso = @KilometrajeIngreso,
                            DescripcionProblema = @DescripcionProblema,
                            DiagnosticoInicial = @DiagnosticoInicial,
                            EstadoOrdenID = @EstadoOrdenID,
                            MecanicoAsignadoID = @MecanicoAsignadoID,
                            AsesorID = @AsesorID,
                            FechaModificacion = GETDATE()
                        WHERE OrdenTrabajoID = @Id";

                    SqlCommand cmd = new SqlCommand(query, conn);
                    cmd.Parameters.AddWithValue("@Id", id);
                    cmd.Parameters.AddWithValue("@SucursalID", orden.SucursalID);
                    cmd.Parameters.AddWithValue("@ClienteID", orden.ClienteID);
                    cmd.Parameters.AddWithValue("@VehiculoID", orden.VehiculoID);
                    cmd.Parameters.AddWithValue("@FechaIngreso", orden.FechaIngreso);
                    cmd.Parameters.AddWithValue("@FechaEstimadaEntrega", orden.FechaEstimadaEntrega ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@KilometrajeIngreso", orden.KilometrajeIngreso);
                    cmd.Parameters.AddWithValue("@DescripcionProblema", orden.DescripcionProblema);
                    cmd.Parameters.AddWithValue("@DiagnosticoInicial", orden.DiagnosticoInicial ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@EstadoOrdenID", orden.EstadoOrdenID);
                    cmd.Parameters.AddWithValue("@MecanicoAsignadoID", orden.MecanicoAsignadoID ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@AsesorID", orden.AsesorID ?? (object)DBNull.Value);

                    int rows = await cmd.ExecuteNonQueryAsync();

                    if (rows > 0)
                    {
                        return Ok(new { success = true, message = "Orden actualizada exitosamente" });
                    }
                    else
                    {
                        return NotFound(new { success = false, message = "Orden no encontrada" });
                    }
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error del servidor: " + ex.Message });
            }
        }

        // DELETE: api/OrdenesTrabajo/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    string deleteQuery = "DELETE FROM OrdenesTrabajo WHERE OrdenTrabajoID = @Id";
                    SqlCommand deleteCmd = new SqlCommand(deleteQuery, conn);
                    deleteCmd.Parameters.AddWithValue("@Id", id);

                    int rows = await deleteCmd.ExecuteNonQueryAsync();

                    if (rows > 0)
                    {
                        return Ok(new { success = true, message = "Orden eliminada exitosamente" });
                    }
                    else
                    {
                        return NotFound(new { success = false, message = "Orden no encontrada" });
                    }
                }
            }
            catch (SqlException ex)
            {
                if (ex.Number == 547)
                {
                    return BadRequest(new { success = false, message = "No se puede eliminar la orden porque tiene servicios o productos asociados" });
                }
                return StatusCode(500, new { success = false, message = "Error del servidor: " + ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error del servidor: " + ex.Message });
            }
        }
    }

    public class OrdenTrabajoRequest
    {
        public int SucursalID { get; set; }
        public int ClienteID { get; set; }
        public int VehiculoID { get; set; }
        public DateTime FechaIngreso { get; set; }
        public DateTime? FechaEstimadaEntrega { get; set; }
        public decimal KilometrajeIngreso { get; set; }
        public string DescripcionProblema { get; set; }
        public string DiagnosticoInicial { get; set; }
        public int EstadoOrdenID { get; set; }
        public int? MecanicoAsignadoID { get; set; }
        public int? AsesorID { get; set; }
    }
}
