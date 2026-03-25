
function cargarSucursales() {
    mostrarCargando('tablaSucursales');
    
    fetchAPI('/Sucursales')
        .then(data => {
            if (data) {
                renderizarSucursales(data);
            }
        })
        .catch(error => {
            console.error('Error al cargar sucursales:', error);
            document.getElementById('tablaSucursales').innerHTML = `
                <tr>
                    <td colspan="8" class="text-center text-danger">
                        Error al cargar las sucursales. Por favor, intenta de nuevo.
                    </td>
                </tr>
            `;
        });
}

function renderizarSucursales(sucursales) {
    const tbody = document.getElementById('tablaSucursales');
    
    if (!sucursales || sucursales.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-muted">
                    No hay sucursales registradas
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = sucursales.map(suc => `
        <tr>
            <td><strong>${suc.codigo}</strong></td>
            <td>${suc.nombreComercial}</td>
            <td>${suc.ciudad || '-'}</td>
            <td>${suc.estado || '-'}</td>
            <td>
                ${suc.esMatriz ? 
                    '<span class="badge badge-primary"><i class="fas fa-star"></i> Matriz</span>' : 
                    '<span class="badge badge-secondary">Sucursal</span>'}
            </td>
            <td>${suc.telefono1 || '-'}</td>
            <td>
                ${suc.activo ? 
                    '<span class="badge success">Activo</span>' : 
                    '<span class="badge danger">Inactivo</span>'}
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-edit" onclick="editarSucursal(${suc.sucursalID})" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="eliminarSucursal(${suc.sucursalID}, '${suc.nombreComercial}')" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function filtrarSucursales() {
    const search = document.getElementById('searchSucursal').value;
    const estado = document.getElementById('filterEstadoSucursal').value;
    const matriz = document.getElementById('filterMatriz').value;
    
    // Convertir "1"/"0" a "true"/"false" para que ASP.NET deserialice bool? correctamente
    const boolMap = { '1': 'true', '0': 'false' };

    let url = '/Sucursales?';
    if (search) url += `search=${encodeURIComponent(search)}&`;
    if (estado !== '' && estado !== null && estado !== undefined) url += `activo=${boolMap[estado] ?? estado}&`;
    if (matriz !== '' && matriz !== null && matriz !== undefined) url += `esMatriz=${boolMap[matriz] ?? matriz}&`;
    
    mostrarCargando('tablaSucursales');
    
    fetchAPI(url)
        .then(data => {
            if (data) {
                renderizarSucursales(data);
            }
        });
}

function modalNuevaSucursal() {
    document.getElementById('modalSucursalTitle').textContent = 'Nueva Sucursal';
    document.getElementById('formSucursal').reset();
    document.getElementById('sucursalId').value = '';
    document.getElementById('modalSucursal').classList.add('active');
}

function editarSucursal(id) {
    fetchAPI(`/Sucursales/${id}`)
        .then(data => {
            if (data) {
                document.getElementById('modalSucursalTitle').textContent = 'Editar Sucursal';
                document.getElementById('sucursalId').value = data.sucursalID;
                document.getElementById('sucursalCodigo').value = data.codigo;
                document.getElementById('sucursalNombre').value = data.nombreComercial;
                document.getElementById('sucursalRazon').value = data.razonSocial || '';
                document.getElementById('sucursalDireccion').value = data.direccion || '';
                document.getElementById('sucursalCiudad').value = data.ciudad || '';
                document.getElementById('sucursalEstado').value = data.estado || '';
                document.getElementById('sucursalCP').value = data.codigoPostal || '';
                document.getElementById('sucursalTelefono1').value = data.telefono1 || '';
                document.getElementById('sucursalTelefono2').value = data.telefono2 || '';
                document.getElementById('sucursalEmail').value = data.email || '';
                document.getElementById('sucursalHorario').value = data.horarioAtencion || '';
                document.getElementById('sucursalFechaApertura').value = data.fechaApertura ? data.fechaApertura.split('T')[0] : '';
                document.getElementById('sucursalEsMatriz').value = data.esMatriz ? '1' : '0';
                document.getElementById('sucursalActivo').value = data.activo ? '1' : '0';
                
                document.getElementById('modalSucursal').classList.add('active');
            }
        });
}

function guardarSucursal(event) {
    event.preventDefault();
    
    const id = document.getElementById('sucursalId').value;
    const sucursal = {
        codigo: document.getElementById('sucursalCodigo').value,
        nombreComercial: document.getElementById('sucursalNombre').value,
        razonSocial: document.getElementById('sucursalRazon').value,
        direccion: document.getElementById('sucursalDireccion').value,
        ciudad: document.getElementById('sucursalCiudad').value,
        estado: document.getElementById('sucursalEstado').value,
        codigoPostal: document.getElementById('sucursalCP').value,
        telefono1: document.getElementById('sucursalTelefono1').value,
        telefono2: document.getElementById('sucursalTelefono2').value,
        email: document.getElementById('sucursalEmail').value,
        horarioAtencion: document.getElementById('sucursalHorario').value,
        fechaApertura: document.getElementById('sucursalFechaApertura').value || null,
        esMatriz: document.getElementById('sucursalEsMatriz').value === '1',
        activo: document.getElementById('sucursalActivo').value === '1'
    };
    
    const method = id ? 'PUT' : 'POST';
    const url = id ? `/Sucursales/${id}` : '/Sucursales';
    
    fetchAPI(url, {
        method: method,
        body: JSON.stringify(sucursal)
    })
    .then(data => {
        if (data) {
            mostrarNotificacion(
                id ? 'Sucursal actualizada correctamente' : 'Sucursal creada correctamente',
                'success'
            );
            cerrarModalSucursal();
            cargarSucursales();
        }
    });
}

function eliminarSucursal(id, nombre) {
    if (confirm(`¿Estás seguro de eliminar la sucursal "${nombre}"?\n\nEsta acción no se puede deshacer.`)) {
        fetchAPI(`/Sucursales/${id}`, {
            method: 'DELETE'
        })
        .then(data => {
            if (data) {
                mostrarNotificacion('Sucursal eliminada correctamente', 'success');
                cargarSucursales();
            }
        });
    }
}

function cerrarModalSucursal() {
    document.getElementById('modalSucursal').classList.remove('active');
}



function cargarOrdenes() {
    mostrarCargando('tablaOrdenes');
    
    fetchAPI('/OrdenesTrabajo')
        .then(data => {
            if (data) {
                renderizarOrdenes(data);
            }
        });
}

function renderizarOrdenes(ordenes) {
    const tbody = document.getElementById('tablaOrdenes');
    
    if (!ordenes || ordenes.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center text-muted">
                    No hay órdenes de trabajo registradas
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = ordenes.map(orden => `
        <tr>
            <td><strong>${orden.numeroOrden}</strong></td>
            <td>${orden.clienteNombre || '-'}</td>
            <td>${orden.vehiculoPlaca || '-'}</td>
            <td>${orden.vehiculoMarca || '-'} ${orden.vehiculoModelo || '-'}</td>
            <td>${formatDate(orden.fechaIngreso)}</td>
            <td>${formatDate(orden.fechaEstimadaEntrega) || '-'}</td>
            <td>
                <span class="badge ${getBadgeEstado(orden.estadoCodigo)}">
                    ${orden.estadoNombre}
                </span>
            </td>
            <td>${formatCurrency(orden.costoEstimadoTotal || 0)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-view" onclick="verOrden(${orden.ordenTrabajoID})" title="Ver Detalle">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon btn-edit" onclick="editarOrden(${orden.ordenTrabajoID})" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function getBadgeEstado(codigo) {
    const badges = {
        'RECIBIDA': 'info',
        'DIAGNOSTICO': 'warning',
        'REPARACION': 'warning',
        'ESP_REPUESTOS': 'danger',
        'COMPLETADA': 'success',
        'ENTREGADA': 'success',
        'CANCELADA': 'danger'
    };
    return badges[codigo] || 'secondary';
}



function cargarClientes() {
    mostrarCargando('tablaClientes');
    
    fetchAPI('/Clientes')
        .then(data => {
            if (data) {
                renderizarClientes(data);
            }
        });
}

function renderizarClientes(clientes) {
    const tbody = document.getElementById('tablaClientes');
    
    if (!clientes || clientes.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-muted">
                    No hay clientes registrados
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = clientes.map(cliente => `
        <tr>
            <td><strong>${cliente.numeroCliente}</strong></td>
            <td>${cliente.nombre} ${cliente.apellidoPaterno || ''} ${cliente.apellidoMaterno || ''}</td>
            <td>${cliente.numeroDocumento || '-'}</td>
            <td>${cliente.telefono || '-'}</td>
            <td>${cliente.email || '-'}</td>
            <td>${cliente.totalVehiculos || 0}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-view" onclick="verCliente(${cliente.clienteID})" title="Ver Detalle">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon btn-edit" onclick="editarCliente(${cliente.clienteID})" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="eliminarCliente(${cliente.clienteID})" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}



function cargarInventario() {
    mostrarCargando('tablaInventario');
    
    fetchAPI('/Inventario')
        .then(data => {
            if (data) {
                renderizarInventario(data);
            }
        });
}

function renderizarInventario(productos) {
    const tbody = document.getElementById('tablaInventario');
    
    if (!productos || productos.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-muted">
                    No hay productos en inventario
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = productos.map(prod => `
        <tr>
            <td><strong>${prod.codigo}</strong></td>
            <td>${prod.nombre}</td>
            <td>${prod.marca || '-'}</td>
            <td>${prod.sucursalNombre || '-'}</td>
            <td class="${prod.cantidadStock <= prod.stockMinimo ? 'text-danger' : ''}">
                <strong>${prod.cantidadStock || 0}</strong>
            </td>
            <td>
                <span class="badge ${getNivelStock(prod.cantidadStock, prod.stockMinimo)}">
                    ${getNivelStockTexto(prod.cantidadStock, prod.stockMinimo)}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-edit" onclick="ajustarStock(${prod.productoID})" title="Ajustar Stock">
                        <i class="fas fa-boxes"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function getNivelStock(stock, minimo) {
    if (stock === 0) return 'danger';
    if (stock <= minimo) return 'danger';
    if (stock <= minimo * 1.5) return 'warning';
    return 'success';
}

function getNivelStockTexto(stock, minimo) {
    if (stock === 0) return 'SIN STOCK';
    if (stock <= minimo) return 'CRÍTICO';
    if (stock <= minimo * 1.5) return 'BAJO';
    return 'NORMAL';
}



function mostrarCargando(tableId) {
    const tbody = document.getElementById(tableId);
    if (tbody) {
        const colspan = tbody.closest('table').querySelectorAll('thead th').length;
        tbody.innerHTML = `
            <tr>
                <td colspan="${colspan}" class="text-center">
                    <div class="loading-spinner">
                        <i class="fas fa-spinner fa-spin"></i> Cargando...
                    </div>
                </td>
            </tr>
        `;
    }
}

console.log(' Módulos cargados correctamente');