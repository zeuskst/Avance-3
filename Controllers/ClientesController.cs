using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.AspNetCore.Authorization;

namespace TallerMecanicoAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ClientesController : ControllerBase
    {
        private readonly string _connectionString;

        public ClientesController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("TallerMecanicoConnection");
        }

        // GET: api/Clientes
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string search = null)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    string query = @"
                        SELECT 
                            c.ClienteID,
                            c.NumeroCliente,
                            c.TipoDocumento,
                            c.NumeroDocumento,
                            c.Nombre,
                            c.ApellidoPaterno,
                            c.ApellidoMaterno,
                            c.Telefono,
                            c.Email,
                            c.Direccion,
                            c.Ciudad,
                            c.Estado,
                            c.CodigoPostal,
                            c.SucursalRegistroID,
                            s.NombreComercial AS SucursalNombre,
                            (SELECT COUNT(*) FROM Vehiculos v WHERE v.ClienteID = c.ClienteID) AS TotalVehiculos
                        FROM Clientes c
                        INNER JOIN Sucursales s ON c.SucursalRegistroID = s.SucursalID
                        WHERE 1=1";

                    if (!string.IsNullOrEmpty(search))
                    {
                        query += " AND (c.Nombre LIKE @Search OR c.ApellidoPaterno LIKE @Search OR c.NumeroDocumento LIKE @Search OR c.Telefono LIKE @Search)";
                    }

                    query += " ORDER BY c.Nombre, c.ApellidoPaterno";

                    SqlCommand cmd = new SqlCommand(query, conn);

                    if (!string.IsNullOrEmpty(search))
                    {
                        cmd.Parameters.AddWithValue("@Search", "%" + search + "%");
                    }

                    List<object> clientes = new List<object>();

                    using (SqlDataReader reader = await cmd.ExecuteReaderAsync())
                    {
                        while (await reader.ReadAsync())
                        {
                            clientes.Add(new
                            {
                                clienteID = reader.GetInt32(0),
                                numeroCliente = reader.GetString(1),
                                tipoDocumento = reader.IsDBNull(2) ? null : reader.GetString(2),
                                numeroDocumento = reader.IsDBNull(3) ? null : reader.GetString(3),
                                nombre = reader.GetString(4),
                                apellidoPaterno = reader.IsDBNull(5) ? null : reader.GetString(5),
                                apellidoMaterno = reader.IsDBNull(6) ? null : reader.GetString(6),
                                telefono = reader.IsDBNull(7) ? null : reader.GetString(7),
                                email = reader.IsDBNull(8) ? null : reader.GetString(8),
                                direccion = reader.IsDBNull(9) ? null : reader.GetString(9),
                                ciudad = reader.IsDBNull(10) ? null : reader.GetString(10),
                                estado = reader.IsDBNull(11) ? null : reader.GetString(11),
                                codigoPostal = reader.IsDBNull(12) ? null : reader.GetString(12),
                                sucursalID = reader.GetInt32(13),
                                sucursalNombre = reader.GetString(14),
                                totalVehiculos = reader.GetInt32(15)
                            });
                        }
                    }

                    return Ok(clientes);
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error del servidor: " + ex.Message });
            }
        }

        // GET: api/Clientes/5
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
                            c.ClienteID,
                            c.NumeroCliente,
                            c.TipoDocumento,
                            c.NumeroDocumento,
                            c.Nombre,
                            c.ApellidoPaterno,
                            c.ApellidoMaterno,
                            c.Telefono,
                            c.Email,
                            c.Direccion,
                            c.Ciudad,
                            c.Estado,
                            c.CodigoPostal,
                            c.SucursalID
                        FROM Clientes c
                        WHERE c.ClienteID = @Id";

                    SqlCommand cmd = new SqlCommand(query, conn);
                    cmd.Parameters.AddWithValue("@Id", id);

                    using (SqlDataReader reader = await cmd.ExecuteReaderAsync())
                    {
                        if (await reader.ReadAsync())
                        {
                            var cliente = new
                            {
                                clienteID = reader.GetInt32(0),
                                numeroCliente = reader.GetString(1),
                                tipoDocumento = reader.IsDBNull(2) ? null : reader.GetString(2),
                                numeroDocumento = reader.IsDBNull(3) ? null : reader.GetString(3),
                                nombre = reader.GetString(4),
                                apellidoPaterno = reader.IsDBNull(5) ? null : reader.GetString(5),
                                apellidoMaterno = reader.IsDBNull(6) ? null : reader.GetString(6),
                                telefono = reader.IsDBNull(7) ? null : reader.GetString(7),
                                email = reader.IsDBNull(8) ? null : reader.GetString(8),
                                direccion = reader.IsDBNull(9) ? null : reader.GetString(9),
                                ciudad = reader.IsDBNull(10) ? null : reader.GetString(10),
                                estado = reader.IsDBNull(11) ? null : reader.GetString(11),
                                codigoPostal = reader.IsDBNull(12) ? null : reader.GetString(12),
                                sucursalID = reader.GetInt32(13)
                            };

                            return Ok(cliente);
                        }
                        else
                        {
                            return NotFound(new { message = "Cliente no encontrado" });
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error del servidor: " + ex.Message });
            }
        }

        // POST: api/Clientes
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] ClienteRequest cliente)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    string query = @"
                        INSERT INTO Clientes (
                            NumeroCliente, TipoDocumento, NumeroDocumento, Nombre, ApellidoPaterno, ApellidoMaterno,
                            FechaNacimiento, Telefono, TelefonoAlternativo, Email, Direccion, Ciudad, Estado,
                            CodigoPostal, SucursalRegistroID, Observaciones, Activo
                        )
                        VALUES (
                            @NumeroCliente, @TipoDocumento, @NumeroDocumento, @Nombre, @ApellidoPaterno, @ApellidoMaterno,
                            @FechaNacimiento, @Telefono, @TelefonoAlternativo, @Email, @Direccion, @Ciudad, @Estado,
                            @CodigoPostal, @SucursalRegistroID, @Observaciones, 1
                        );
                        SELECT CAST(SCOPE_IDENTITY() as int);";

                    SqlCommand cmd = new SqlCommand(query, conn);
                    cmd.Parameters.AddWithValue("@NumeroCliente", cliente.NumeroCliente);
                    cmd.Parameters.AddWithValue("@TipoDocumento", cliente.TipoDocumento ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@NumeroDocumento", cliente.NumeroDocumento);
                    cmd.Parameters.AddWithValue("@Nombre", cliente.Nombre);
                    cmd.Parameters.AddWithValue("@ApellidoPaterno", cliente.ApellidoPaterno ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@ApellidoMaterno", cliente.ApellidoMaterno ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@FechaNacimiento", cliente.FechaNacimiento ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Telefono", cliente.Telefono ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@TelefonoAlternativo", cliente.TelefonoAlternativo ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Email", cliente.Email ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Direccion", cliente.Direccion ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Ciudad", cliente.Ciudad ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Estado", cliente.Estado ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@CodigoPostal", cliente.CodigoPostal ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@SucursalRegistroID", cliente.SucursalRegistroID);
                    cmd.Parameters.AddWithValue("@Observaciones", cliente.Observaciones ?? (object)DBNull.Value);

                    int clienteId = (int)await cmd.ExecuteScalarAsync();

                    return Ok(new { success = true, clienteID = clienteId, message = "Cliente creado exitosamente" });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error del servidor: " + ex.Message });
            }
        }

        // PUT: api/Clientes/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] ClienteRequest cliente)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    string query = @"
                        UPDATE Clientes SET
                            NumeroCliente = @NumeroCliente,
                            TipoDocumento = @TipoDocumento,
                            NumeroDocumento = @NumeroDocumento,
                            Nombre = @Nombre,
                            ApellidoPaterno = @ApellidoPaterno,
                            ApellidoMaterno = @ApellidoMaterno,
                            FechaNacimiento = @FechaNacimiento,
                            Telefono = @Telefono,
                            TelefonoAlternativo = @TelefonoAlternativo,
                            Email = @Email,
                            Direccion = @Direccion,
                            Ciudad = @Ciudad,
                            Estado = @Estado,
                            CodigoPostal = @CodigoPostal,
                            SucursalRegistroID = @SucursalRegistroID,
                            Observaciones = @Observaciones,
                            FechaModificacion = GETDATE()
                        WHERE ClienteID = @Id";

                    SqlCommand cmd = new SqlCommand(query, conn);
                    cmd.Parameters.AddWithValue("@Id", id);
                    cmd.Parameters.AddWithValue("@NumeroCliente", cliente.NumeroCliente);
                    cmd.Parameters.AddWithValue("@TipoDocumento", cliente.TipoDocumento ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@NumeroDocumento", cliente.NumeroDocumento);
                    cmd.Parameters.AddWithValue("@Nombre", cliente.Nombre);
                    cmd.Parameters.AddWithValue("@ApellidoPaterno", cliente.ApellidoPaterno ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@ApellidoMaterno", cliente.ApellidoMaterno ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@FechaNacimiento", cliente.FechaNacimiento ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Telefono", cliente.Telefono ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@TelefonoAlternativo", cliente.TelefonoAlternativo ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Email", cliente.Email ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Direccion", cliente.Direccion ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Ciudad", cliente.Ciudad ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@Estado", cliente.Estado ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@CodigoPostal", cliente.CodigoPostal ?? (object)DBNull.Value);
                    cmd.Parameters.AddWithValue("@SucursalRegistroID", cliente.SucursalRegistroID);
                    cmd.Parameters.AddWithValue("@Observaciones", cliente.Observaciones ?? (object)DBNull.Value);

                    int rows = await cmd.ExecuteNonQueryAsync();

                    if (rows > 0)
                    {
                        return Ok(new { success = true, message = "Cliente actualizado exitosamente" });
                    }
                    else
                    {
                        return NotFound(new { success = false, message = "Cliente no encontrado" });
                    }
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error del servidor: " + ex.Message });
            }
        }

        // DELETE: api/Clientes/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    await conn.OpenAsync();

                    string deleteQuery = "DELETE FROM Clientes WHERE ClienteID = @Id";
                    SqlCommand deleteCmd = new SqlCommand(deleteQuery, conn);
                    deleteCmd.Parameters.AddWithValue("@Id", id);

                    int rows = await deleteCmd.ExecuteNonQueryAsync();

                    if (rows > 0)
                    {
                        return Ok(new { success = true, message = "Cliente eliminado exitosamente" });
                    }
                    else
                    {
                        return NotFound(new { success = false, message = "Cliente no encontrado" });
                    }
                }
            }
            catch (SqlException ex)
            {
                if (ex.Number == 547)
                {
                    return BadRequest(new { success = false, message = "No se puede eliminar el cliente porque tiene vehículos u órdenes asociadas" });
                }
                return StatusCode(500, new { success = false, message = "Error del servidor: " + ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error del servidor: " + ex.Message });
            }
        }
    }

    public class ClienteRequest
    {
        public string NumeroCliente { get; set; }
        public string TipoDocumento { get; set; }
        public string NumeroDocumento { get; set; }
        public string Nombre { get; set; }
        public string ApellidoPaterno { get; set; }
        public string ApellidoMaterno { get; set; }
        public DateTime? FechaNacimiento { get; set; }
        public string Telefono { get; set; }
        public string TelefonoAlternativo { get; set; }
        public string Email { get; set; }
        public string Direccion { get; set; }
        public string Ciudad { get; set; }
        public string Estado { get; set; }
        public string CodigoPostal { get; set; }
        public int SucursalRegistroID { get; set; }
        public string Observaciones { get; set; }
    }
}
