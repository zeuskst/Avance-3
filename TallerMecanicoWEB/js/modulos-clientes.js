

let clienteActualId = null;


function cargarClientes() {
    mostrarCargando('tablaClientes');
    cargarEstadisticasClientes();
    cargarFiltrosClientes();
    
    fetchAPI('/Clientes')
        .then(data => {
            if (data) {
                renderizarClientes(data);
            }
        })
        .catch(err => {
            console.error('Error al cargar clientes:', err);
            document.getElementById('tablaClientes').innerHTML = `
                <tr><td colspan="9" class="text-center text-danger">Error al cargar clientes</td></tr>
            `;
        });
}


function renderizarClientes(clientes) {
    const tbody = document.getElementById('tablaClientes');
    
    if (!clientes || clientes.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center text-muted">
                    No hay clientes registrados
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = clientes.map(cliente => {
        const nombreCompleto = `${cliente.nombre} ${cliente.apellidoPaterno || ''} ${cliente.apellidoMaterno || ''}`.trim();
        const documento = `${cliente.tipoDocumento || ''} ${cliente.numeroDocumento || ''}`.trim();
        
        return `
        <tr>
            <td><strong>${cliente.numeroCliente}</strong></td>
            <td>
                ${nombreCompleto}
                ${cliente.totalVehiculos > 0 ? '<br><span class="badge info"><i class="fas fa-car"></i> ' + cliente.totalVehiculos + ' vehículo(s)</span>' : ''}
            </td>
            <td><small>${documento}</small></td>
            <td>
                ${cliente.telefono || '-'}
                ${cliente.telefonoAlternativo ? '<br><small class="text-muted">' + cliente.telefonoAlternativo + '</small>' : ''}
            </td>
            <td><small>${cliente.email || '-'}</small></td>
            <td>${cliente.ciudad || '-'}</td>
            <td class="text-center">
                <span class="badge ${cliente.totalVehiculos > 0 ? 'success' : 'secondary'}">
                    ${cliente.totalVehiculos || 0}
                </span>
            </td>
            <td><small>${cliente.sucursalNombre || '-'}</small></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-view" onclick="verDetalleCliente(${cliente.clienteID})" title="Ver Detalle">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon btn-edit" onclick="editarCliente(${cliente.clienteID})" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="eliminarCliente(${cliente.clienteID}, '${nombreCompleto}')" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
        `;
    }).join('');
}


function cargarEstadisticasClientes() {
    fetchAPI('/Clientes')
        .then(data => {
            if (data) {
                
                document.getElementById('totalClientesCount').textContent = data.length;
                
               
                const hoy = new Date();
                const primerDiaMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
                const nuevos = data.filter(c => new Date(c.fechaRegistro) >= primerDiaMes);
                document.getElementById('clientesNuevosMes').textContent = nuevos.length;
                
              
                const conVehiculos = data.filter(c => c.totalVehiculos > 0);
                document.getElementById('clientesConVehiculos').textContent = conVehiculos.length;
                
                
                const vip = data.filter(c => c.totalVehiculos >= 2);
                document.getElementById('clientesVIP').textContent = vip.length;
            }
        });
}


function cargarFiltrosClientes() {
    
    fetchAPI('/Sucursales')
        .then(data => {
            if (data) {
                const filterSelect = document.getElementById('filterSucursalCliente');
                const modalSelect = document.getElementById('clienteSucursal');
                
                
                filterSelect.innerHTML = '<option value="">Todas las sucursales</option>';
                modalSelect.innerHTML = '<option value="">Seleccione...</option>';
                
                
                data.forEach(suc => {
                    const option = `<option value="${suc.sucursalID}">${suc.nombreComercial}</option>`;
                    filterSelect.innerHTML += option;
                    modalSelect.innerHTML += option;
                });
            }
        });
}


function filtrarClientes() {
    const searchText = document.getElementById('searchCliente').value.toLowerCase();
    const sucursalID = document.getElementById('filterSucursalCliente').value;
    
    mostrarCargando('tablaClientes');
    
    let url = '/Clientes?';
    if (searchText) {
        url += `search=${encodeURIComponent(searchText)}&`;
    }
    
    fetchAPI(url)
        .then(data => {
            if (data) {
                let clientesFiltrados = data;
                
               
                if (sucursalID) {
                    clientesFiltrados = clientesFiltrados.filter(c => 
                        c.sucursalID == sucursalID
                    );
                }
                
                renderizarClientes(clientesFiltrados);
            }
        });
}


function limpiarFiltrosClientes() {
    document.getElementById('searchCliente').value = '';
    document.getElementById('filterSucursalCliente').value = '';
    cargarClientes();
}

function modalNuevoCliente() {
  
    document.getElementById('formCliente').reset();
    document.getElementById('clienteId').value = '';
    
    
    document.getElementById('modalClienteTitle').textContent = 'Nuevo Cliente';
    document.getElementById('btnGuardarClienteText').textContent = 'Guardar Cliente';
    
    
    generarNumeroCliente();
    
    
    document.getElementById('modalCliente').classList.add('active');
}


function generarNumeroCliente() {
    fetchAPI('/Clientes')
        .then(data => {
            if (data && data.length > 0) {
                
                const numeros = data.map(c => {
                    const match = c.numeroCliente.match(/CLI-(\d+)/);
                    return match ? parseInt(match[1]) : 0;
                });
                const maxNum = Math.max(...numeros);
                const nuevoNum = (maxNum + 1).toString().padStart(4, '0');
                document.getElementById('clienteNumero').value = `CLI-${nuevoNum}`;
            } else {
                document.getElementById('clienteNumero').value = 'CLI-0001';
            }
        })
        .catch(() => {
            document.getElementById('clienteNumero').value = 'CLI-0001';
        });
}


async function editarCliente(id) {
    try {
        const cliente = await fetchAPI(`/Clientes/${id}`);
        
        if (!cliente) {
            mostrarNotificacion('No se pudo cargar el cliente', 'error');
            return;
        }

        
        document.getElementById('modalClienteTitle').textContent = 'Editar Cliente';
        document.getElementById('btnGuardarClienteText').textContent = 'Actualizar Cliente';
        
       
        document.getElementById('clienteId').value = cliente.clienteID;
        document.getElementById('clienteNumero').value = cliente.numeroCliente;
        document.getElementById('clienteSucursal').value = cliente.sucursalRegistroID;
        document.getElementById('clienteTipoDoc').value = cliente.tipoDocumento || 'RFC';
        document.getElementById('clienteNumDoc').value = cliente.numeroDocumento;
        document.getElementById('clienteNombre').value = cliente.nombre;
        document.getElementById('clienteApellidoP').value = cliente.apellidoPaterno || '';
        document.getElementById('clienteApellidoM').value = cliente.apellidoMaterno || '';
        
        if (cliente.fechaNacimiento) {
            const fecha = new Date(cliente.fechaNacimiento);
            document.getElementById('clienteFechaNac').value = fecha.toISOString().split('T')[0];
        }
        
        document.getElementById('clienteTelefono').value = cliente.telefono || '';
        document.getElementById('clienteTelefonoAlt').value = cliente.telefonoAlternativo || '';
        document.getElementById('clienteEmail').value = cliente.email || '';
        document.getElementById('clienteDireccion').value = cliente.direccion || '';
        document.getElementById('clienteCiudad').value = cliente.ciudad || '';
        document.getElementById('clienteEstado').value = cliente.estado || '';
        document.getElementById('clienteCP').value = cliente.codigoPostal || '';
        document.getElementById('clienteObservaciones').value = cliente.observaciones || '';
        
     
        document.getElementById('modalCliente').classList.add('active');
        
    } catch (error) {
        console.error('Error al cargar cliente:', error);
        mostrarNotificacion('Error al cargar los datos del cliente', 'error');
    }
}


async function guardarCliente(event) {
    event.preventDefault();
    
    const clienteId = document.getElementById('clienteId').value;
    const esEdicion = clienteId !== '';
    
   
    const clienteData = {
        numeroCliente: document.getElementById('clienteNumero').value,
        sucursalRegistroID: parseInt(document.getElementById('clienteSucursal').value),
        tipoDocumento: document.getElementById('clienteTipoDoc').value,
        numeroDocumento: document.getElementById('clienteNumDoc').value,
        nombre: document.getElementById('clienteNombre').value,
        apellidoPaterno: document.getElementById('clienteApellidoP').value || null,
        apellidoMaterno: document.getElementById('clienteApellidoM').value || null,
        fechaNacimiento: document.getElementById('clienteFechaNac').value || null,
        telefono: document.getElementById('clienteTelefono').value,
        telefonoAlternativo: document.getElementById('clienteTelefonoAlt').value || null,
        email: document.getElementById('clienteEmail').value || null,
        direccion: document.getElementById('clienteDireccion').value || null,
        ciudad: document.getElementById('clienteCiudad').value || null,
        estado: document.getElementById('clienteEstado').value || null,
        codigoPostal: document.getElementById('clienteCP').value || null,
        observaciones: document.getElementById('clienteObservaciones').value || null
    };
    
    try {
        let result;
        
        if (esEdicion) {
            result = await fetchAPI(`/Clientes/${clienteId}`, {
                method: 'PUT',
                body: JSON.stringify(clienteData)
            });
        } else {
            result = await fetchAPI('/Clientes', {
                method: 'POST',
                body: JSON.stringify(clienteData)
            });
        }
        
        if (result && result.success) {
            mostrarNotificacion(
                esEdicion ? 'Cliente actualizado exitosamente' : 'Cliente creado exitosamente',
                'success'
            );
            cerrarModalCliente();
            cargarClientes();
        } else {
            mostrarNotificacion(result.message || 'Error al guardar el cliente', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al guardar el cliente', 'error');
    }
}

async function eliminarCliente(id, nombre) {
    if (!confirm(`¿Está seguro de eliminar al cliente ${nombre}?\n\nEsta acción no se puede deshacer.`)) {
        return;
    }
    
    try {
        const result = await fetchAPI(`/Clientes/${id}`, {
            method: 'DELETE'
        });
        
        if (result && result.success) {
            mostrarNotificacion('Cliente eliminado exitosamente', 'success');
            cargarClientes();
        } else {
            mostrarNotificacion(result.message || 'Error al eliminar el cliente', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al eliminar el cliente', 'error');
    }
}


async function verDetalleCliente(id) {
    try {
        clienteActualId = id;
        const cliente = await fetchAPI(`/Clientes/${id}`);
        
        if (!cliente) {
            mostrarNotificacion('No se pudo cargar el cliente', 'error');
            return;
        }

        
        const nombreCompleto = `${cliente.nombre} ${cliente.apellidoPaterno || ''} ${cliente.apellidoMaterno || ''}`.trim();
        document.getElementById('detalleClienteNombre').textContent = nombreCompleto;
        document.getElementById('detalleClienteNumero').textContent = cliente.numeroCliente;
        document.getElementById('detalleNumeroCliente').textContent = cliente.numeroCliente;
        document.getElementById('detalleDocumento').textContent = `${cliente.tipoDocumento} ${cliente.numeroDocumento}`;
        document.getElementById('detalleFechaNac').textContent = cliente.fechaNacimiento ? new Date(cliente.fechaNacimiento).toLocaleDateString('es-MX') : '-';
        document.getElementById('detalleTelefono').textContent = cliente.telefono || '-';
        document.getElementById('detalleTelefonoAlt').textContent = cliente.telefonoAlternativo || '-';
        document.getElementById('detalleEmail').textContent = cliente.email || '-';
        document.getElementById('detalleDireccion').textContent = cliente.direccion || '-';
        document.getElementById('detalleCiudadEstado').textContent = `${cliente.ciudad || '-'}, ${cliente.estado || '-'}`;
        document.getElementById('detalleSucursal').textContent = cliente.sucursalNombre || '-';
        document.getElementById('detalleFechaRegistro').textContent = new Date(cliente.fechaRegistro).toLocaleDateString('es-MX');
        
   
        if (cliente.observaciones) {
            document.getElementById('seccionObservaciones').style.display = 'block';
            document.getElementById('detalleObservaciones').textContent = cliente.observaciones;
        } else {
            document.getElementById('seccionObservaciones').style.display = 'none';
        }
        
        
        cargarVehiculosCliente(id);
        
       
        document.getElementById('modalDetalleCliente').classList.add('active');
        
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al cargar el detalle del cliente', 'error');
    }
}


async function cargarVehiculosCliente(clienteID) {
    try {
        const vehiculos = await fetchAPI(`/Vehiculos?clienteID=${clienteID}`);
        const container = document.getElementById('listaVehiculosCliente');
        
        if (!vehiculos || vehiculos.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay vehículos registrados para este cliente.</p>';
            return;
        }
        
        container.innerHTML = vehiculos.map(v => `
            <div class="vehicle-card">
                <div class="vehicle-icon">
                    <i class="fas fa-car"></i>
                </div>
                <div class="vehicle-info">
                    <h4>${v.marca} ${v.modelo} (${v.anio})</h4>
                    <p><strong>Placa:</strong> ${v.placa}</p>
                    <p><strong>Color:</strong> ${v.color || '-'} | <strong>Combustible:</strong> ${v.tipoCombustible || '-'}</p>
                    <p><strong>Kilometraje:</strong> ${v.kilometrajeActual ? formatNumber(v.kilometrajeActual) + ' km' : '-'}</p>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error al cargar vehículos:', error);
    }
}


function cambiarTabCliente(tab) {
   
    document.querySelectorAll('#modalDetalleCliente .tab-content').forEach(t => {
        t.style.display = 'none';
        t.classList.remove('active');
    });
    
    document.querySelectorAll('#modalDetalleCliente .tab-btn').forEach(t => {
        t.classList.remove('active');
    });
    

    document.getElementById(`tab-cliente-${tab}`).style.display = 'block';
    document.getElementById(`tab-cliente-${tab}`).classList.add('active');
    event.target.closest('.tab-btn').classList.add('active');
}


function cerrarModalCliente() {
    document.getElementById('modalCliente').classList.remove('active');
}

function cerrarModalDetalleCliente() {
    document.getElementById('modalDetalleCliente').classList.remove('active');
}

function editarClienteDesdeDetalle() {
    cerrarModalDetalleCliente();
    editarCliente(clienteActualId);
}

function agregarVehiculoCliente() {
    mostrarNotificacion('Función en desarrollo', 'info');
}

function imprimirFichaCliente() {
    mostrarNotificacion('Función de impresión en desarrollo', 'info');
}


function formatNumber(num) {
    return new Intl.NumberFormat('es-MX').format(num);
}