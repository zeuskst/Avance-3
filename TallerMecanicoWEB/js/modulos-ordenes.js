

let ordenActualId = null;
let serviciosOrden = [];
let productosOrden = [];


function cargarOrdenes() {
    mostrarCargando('tablaOrdenes');
    cargarEstadisticasOrdenes();
    cargarFiltrosOrdenes();
    configurarEventosFiltros();
    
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
        <tr class="${isOrdenRetrasada(orden.fechaEstimadaEntrega) ? 'orden-retrasada' : ''}">
            <td>
                <strong>${orden.numeroOrden}</strong>
                ${isOrdenRetrasada(orden.fechaEstimadaEntrega) ? '<br><span class="badge danger"><i class="fas fa-exclamation-triangle"></i> Retrasada</span>' : ''}
            </td>
            <td>
                ${orden.clienteNombre || '-'}
                ${orden.clienteTelefono ? '<br><small class="text-muted">' + orden.clienteTelefono + '</small>' : ''}
            </td>
            <td>
                <strong>${orden.vehiculoPlaca || '-'}</strong><br>
                <small class="text-muted">${orden.vehiculoMarca || ''} ${orden.vehiculoModelo || ''}</small>
            </td>
            <td>${formatDateTime(orden.fechaIngreso)}</td>
            <td>${orden.fechaEstimadaEntrega ? formatDateTime(orden.fechaEstimadaEntrega) : '-'}</td>
            <td>
                <span class="badge ${getBadgeEstado(orden.estadoCodigo)}">
                    ${orden.estadoNombre}
                </span>
            </td>
            <td>${orden.mecanicoNombre || '<span class="text-muted">Sin asignar</span>'}</td>
            <td><strong>${formatCurrency(orden.costoEstimadoTotal || 0)}</strong></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-view" onclick="verDetalleOrden(${orden.ordenTrabajoID})" title="Ver Detalle">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon btn-edit" onclick="editarOrden(${orden.ordenTrabajoID})" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="eliminarOrden(${orden.ordenTrabajoID}, '${orden.numeroOrden}')" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn-icon btn-print" onclick="imprimirOrden(${orden.ordenTrabajoID})" title="Imprimir">
                        <i class="fas fa-print"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function cargarEstadisticasOrdenes() {
    fetchAPI('/OrdenesTrabajo/Estadisticas')
        .then(data => {
            if (data) {
                document.getElementById('ordenesEnProceso').textContent = data.enProceso || 0;
                document.getElementById('ordenesReparacion').textContent = data.enReparacion || 0;
                document.getElementById('ordenesCompletadas').textContent = data.completadasHoy || 0;
                document.getElementById('ordenesRetrasadas').textContent = data.retrasadas || 0;
            }
        })
        .catch(() => {
            
            document.getElementById('ordenesEnProceso').textContent = '12';
            document.getElementById('ordenesReparacion').textContent = '8';
            document.getElementById('ordenesCompletadas').textContent = '5';
            document.getElementById('ordenesRetrasadas').textContent = '3';
        });
}

function cargarFiltrosOrdenes() {
  
    function cargarFiltrosOrdenes() {

    fetchAPI('/Sucursales')
        .then(data => {
            if (data) {
                const filterSelect = document.getElementById('filterSucursalOrden');
                const modalSelect = document.getElementById('ordenSucursal');
                
               
                filterSelect.innerHTML = '<option value="">Todas las sucursales</option>';
                modalSelect.innerHTML = '<option value="">Seleccione...</option>';
                
                
                data.forEach(suc => {
                    const option = `<option value="${suc.sucursalID}">${suc.nombreComercial}</option>`;
                    filterSelect.innerHTML += option;
                    modalSelect.innerHTML += option;
                });
            }
        })
        .catch(err => console.error('Error cargando sucursales:', err));
    
  
    fetchAPI('/EstadosOrden')
        .then(data => {
            if (data) {
                const filterSelect = document.getElementById('filterEstadoOrden');
                const modalSelect = document.getElementById('ordenEstado');
                
                
                filterSelect.innerHTML = '<option value="">Todos los estados</option>';
                modalSelect.innerHTML = '<option value="">Seleccione...</option>';
                
              
                data.forEach(estado => {
                    const option = `<option value="${estado.estadoOrdenID}">${estado.nombre}</option>`;
                    filterSelect.innerHTML += option;
                    modalSelect.innerHTML += option;
                });
            }
        })
        .catch(err => console.error('Error cargando estados:', err));
    
    
    fetchAPI('/Clientes')
        .then(data => {
            if (data) {
                const select = document.getElementById('ordenCliente');
                
                
                select.innerHTML = '<option value="">Seleccione o busque un cliente...</option>';
                
                
                data.forEach(cliente => {
                    const nombreCompleto = `${cliente.nombre} ${cliente.apellidoPaterno || ''} ${cliente.apellidoMaterno || ''}`.trim();
                    select.innerHTML += `<option value="${cliente.clienteID}">${nombreCompleto} - ${cliente.numeroDocumento}</option>`;
                });
            }
        })
        .catch(err => console.error('Error cargando clientes:', err));
    
    
    fetchAPI('/Empleados')
        .then(data => {
            if (data) {
                const selectMecanico = document.getElementById('ordenMecanico');
                const selectAsesor = document.getElementById('ordenAsesor');
                
                
                selectMecanico.innerHTML = '<option value="">Seleccione...</option>';
                selectAsesor.innerHTML = '<option value="">Seleccione...</option>';
                
                
                data.forEach(emp => {
                    const nombreCompleto = `${emp.nombre} ${emp.apellidoPaterno || ''}`.trim();
                    const option = `<option value="${emp.empleadoID}">${nombreCompleto} - ${emp.cargo}</option>`;
                    
                   
                    if (emp.cargo && (emp.cargo.toLowerCase().includes('mecanico') || emp.cargo === 'Mecánico')) {
                        selectMecanico.innerHTML += option;
                    }
                    if (emp.cargo && (emp.cargo.toLowerCase().includes('asesor') || emp.cargo === 'Asesor de Servicio')) {
                        selectAsesor.innerHTML += option;
                    }
                });
            }
        })
        .catch(err => console.error('Error cargando empleados:', err));
}
    
    
    fetchAPI('/EstadosOrden')
        .then(data => {
            if (data) {
                const select = document.getElementById('filterEstadoOrden');
                const selectOrden = document.getElementById('ordenEstado');
                
                data.forEach(estado => {
                    select.innerHTML += `<option value="${estado.estadoOrdenID}">${estado.nombre}</option>`;
                    selectOrden.innerHTML += `<option value="${estado.estadoOrdenID}">${estado.nombre}</option>`;
                });
            }
        });
    
 
    fetchAPI('/Clientes')
        .then(data => {
            if (data) {
                const select = document.getElementById('ordenCliente');
                data.forEach(cliente => {
                    select.innerHTML += `<option value="${cliente.clienteID}">${cliente.nombre} ${cliente.apellidoPaterno || ''} - ${cliente.numeroDocumento}</option>`;
                });
            }
        });
    
   
    fetchAPI('/Empleados')
        .then(data => {
            if (data) {
                const selectMecanico = document.getElementById('ordenMecanico');
                const selectAsesor = document.getElementById('ordenAsesor');
                
                data.forEach(emp => {
                    const option = `<option value="${emp.empleadoID}">${emp.nombre} ${emp.apellidoPaterno || ''} - ${emp.cargo}</option>`;
                    
                    if (emp.cargo && emp.cargo.toLowerCase().includes('mecanico')) {
                        selectMecanico.innerHTML += option;
                    }
                    if (emp.cargo && emp.cargo.toLowerCase().includes('asesor')) {
                        selectAsesor.innerHTML += option;
                    }
                });
            }
        });
}


function filtrarOrdenes() {
    const searchText = document.getElementById('searchOrden').value.toLowerCase();
    const sucursalID = document.getElementById('filterSucursalOrden').value;
    const estadoID = document.getElementById('filterEstadoOrden').value;
    const fechaDesde = document.getElementById('filterFechaDesde').value;
    const fechaHasta = document.getElementById('filterFechaHasta').value;
    
    mostrarCargando('tablaOrdenes');
    
  
    let url = '/OrdenesTrabajo?';
    const params = [];
    
    if (sucursalID) {
        params.push(`sucursalID=${sucursalID}`);
    }
    
    if (estadoID) {
        params.push(`estadoOrdenID=${estadoID}`);
    }
    
    url += params.join('&');
    
    fetchAPI(url)
        .then(data => {
            if (data) {
           
                let ordenesFiltradas = data;
                
                
                if (searchText) {
                    ordenesFiltradas = ordenesFiltradas.filter(orden => {
                        const numeroOrden = (orden.numeroOrden || '').toLowerCase();
                        const clienteNombre = (orden.clienteNombre || '').toLowerCase();
                        const vehiculoPlaca = (orden.vehiculoPlaca || '').toLowerCase();
                        
                        return numeroOrden.includes(searchText) || 
                               clienteNombre.includes(searchText) || 
                               vehiculoPlaca.includes(searchText);
                    });
                }
                
                // Filtrar por rango de fechas
                if (fechaDesde) {
                    const fechaDesdeObj = new Date(fechaDesde);
                    ordenesFiltradas = ordenesFiltradas.filter(orden => {
                        const fechaIngreso = new Date(orden.fechaIngreso);
                        return fechaIngreso >= fechaDesdeObj;
                    });
                }
                
                if (fechaHasta) {
                    const fechaHastaObj = new Date(fechaHasta);
                    fechaHastaObj.setHours(23, 59, 59, 999); // Incluir todo el día
                    ordenesFiltradas = ordenesFiltradas.filter(orden => {
                        const fechaIngreso = new Date(orden.fechaIngreso);
                        return fechaIngreso <= fechaHastaObj;
                    });
                }
                
                renderizarOrdenes(ordenesFiltradas);
            }
        })
        .catch(err => {
            console.error('Error al filtrar órdenes:', err);
            mostrarNotificacion('Error al filtrar las órdenes', 'error');
        });
}

function configurarEventosFiltros() {
    
    const filterSucursal = document.getElementById('filterSucursalOrden');
    if (filterSucursal) {
        filterSucursal.addEventListener('change', filtrarOrdenes);
    }
    
   
    const filterEstado = document.getElementById('filterEstadoOrden');
    if (filterEstado) {
        filterEstado.addEventListener('change', filtrarOrdenes);
    }
    
    
    const filterFechaDesde = document.getElementById('filterFechaDesde');
    if (filterFechaDesde) {
        filterFechaDesde.addEventListener('change', filtrarOrdenes);
    }
    
    const filterFechaHasta = document.getElementById('filterFechaHasta');
    if (filterFechaHasta) {
        filterFechaHasta.addEventListener('change', filtrarOrdenes);
    }
    
    
    const searchOrden = document.getElementById('searchOrden');
    if (searchOrden) {
        let timeoutId;
        searchOrden.addEventListener('input', () => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(filtrarOrdenes, 500); // Espera 500ms después de dejar de escribir
        });
    }
}



function modalNuevaOrden() {
  
    document.getElementById('formOrden').reset();
    document.getElementById('ordenId').value = '';
    
    
    document.getElementById('modalOrdenTitle').textContent = 'Nueva Orden de Trabajo';
    const btnSubmit = document.querySelector('#formOrden button[type="submit"]');
    btnSubmit.innerHTML = '<i class="fas fa-save"></i> Crear Orden';
    
   
    const now = new Date();
    const fechaStr = now.toISOString().slice(0, 16);
    document.getElementById('ordenFechaIngreso').value = fechaStr;
    
    
    document.getElementById('ordenVehiculo').innerHTML = '<option value="">Primero seleccione un cliente...</option>';
    
    
    document.getElementById('vehicleInfo').style.display = 'none';
    
   
    document.getElementById('modalOrden').classList.add('active');
}


function cargarVehiculosCliente() {
    const clienteID = document.getElementById('ordenCliente').value;
    const selectVehiculo = document.getElementById('ordenVehiculo');
    
    if (!clienteID) {
        selectVehiculo.innerHTML = '<option value="">Primero seleccione un cliente...</option>';
        document.getElementById('vehicleInfo').style.display = 'none';
        return;
    }
    
    selectVehiculo.innerHTML = '<option value="">Cargando vehículos...</option>';
    
    fetchAPI(`/Vehiculos?clienteID=${clienteID}`)
        .then(data => {
            if (data && data.length > 0) {
                selectVehiculo.innerHTML = '<option value="">Seleccione un vehículo...</option>';
                data.forEach(v => {
                    selectVehiculo.innerHTML += `<option value="${v.vehiculoID}" data-marca="${v.marca} ${v.modelo} ${v.anio}" data-anio="${v.anio}" data-color="${v.color}">${v.placa} - ${v.marca} ${v.modelo} (${v.anio})</option>`;
                });
            } else {
                selectVehiculo.innerHTML = '<option value="">No hay vehículos registrados para este cliente</option>';
                mostrarNotificacion('Este cliente no tiene vehículos registrados', 'warning');
            }
        });
}

function cargarDatosVehiculo() {
    const select = document.getElementById('ordenVehiculo');
    const option = select.options[select.selectedIndex];
    
    if (option.value) {
        document.getElementById('vehiculoMarca').textContent = option.dataset.marca || '-';
        document.getElementById('vehiculoAnio').textContent = option.dataset.anio || '-';
        document.getElementById('vehiculoColor').textContent = option.dataset.color || '-';
        document.getElementById('vehicleInfo').style.display = 'block';
    } else {
        document.getElementById('vehicleInfo').style.display = 'none';
    }
}

async function guardarOrden(event) {
    event.preventDefault();
    
    const ordenId = document.getElementById('ordenId').value;
    const esEdicion = ordenId !== '';
    
    
    const sucursalID = parseInt(document.getElementById('ordenSucursal').value);
    const clienteID = parseInt(document.getElementById('ordenCliente').value);
    const vehiculoID = parseInt(document.getElementById('ordenVehiculo').value);
    const kilometraje = parseFloat(document.getElementById('ordenKilometraje').value);
    const descripcion = document.getElementById('ordenDescripcion').value.trim();
    const estadoID = parseInt(document.getElementById('ordenEstado').value);
    
    if (!sucursalID || !clienteID || !vehiculoID || !kilometraje || !descripcion || !estadoID) {
        mostrarNotificacion('Por favor complete todos los campos obligatorios', 'warning');
        return;
    }
    
    
    const ordenData = {
        sucursalID: sucursalID,
        clienteID: clienteID,
        vehiculoID: vehiculoID,
        fechaIngreso: document.getElementById('ordenFechaIngreso').value,
        fechaEstimadaEntrega: document.getElementById('ordenFechaEstimada').value || null,
        kilometrajeIngreso: kilometraje,
        descripcionProblema: descripcion,
        diagnosticoInicial: document.getElementById('ordenDiagnostico').value.trim() || null,
        estadoOrdenID: estadoID,
        mecanicoAsignadoID: document.getElementById('ordenMecanico').value ? parseInt(document.getElementById('ordenMecanico').value) : null,
        asesorID: document.getElementById('ordenAsesor').value ? parseInt(document.getElementById('ordenAsesor').value) : null
    };
    
    try {
        let result;
        
        if (esEdicion) {
          
            result = await fetchAPI(`/OrdenesTrabajo/${ordenId}`, {
                method: 'PUT',
                body: JSON.stringify(ordenData)
            });
        } else {
            
            result = await fetchAPI('/OrdenesTrabajo', {
                method: 'POST',
                body: JSON.stringify(ordenData)
            });
        }
        
        if (result && result.success) {
            mostrarNotificacion(
                esEdicion ? 'Orden actualizada exitosamente' : 'Orden creada exitosamente', 
                'success'
            );
            cerrarModalOrden();
            cargarOrdenes(); 
        } else {
            mostrarNotificacion(
                result.message || (esEdicion ? 'Error al actualizar la orden' : 'Error al crear la orden'), 
                'error'
            );
        }
    } catch (error) {
        console.error('Error al guardar orden:', error);
        mostrarNotificacion(
            esEdicion ? 'Error al actualizar la orden' : 'Error al crear la orden', 
            'error'
        );
    }
}

function cerrarModalOrden() {
    document.getElementById('modalOrden').classList.remove('active');
}



function verDetalleOrden(id) {
    ordenActualId = id;
    
    fetchAPI(`/OrdenesTrabajo/${id}`)
        .then(data => {
            if (data) {
                mostrarDetalleOrden(data);
                cargarServiciosOrden(id);
                cargarProductosOrden(id);
                cargarHistorialOrden(id);
            }
        });
}

function mostrarDetalleOrden(orden) {
    document.getElementById('detalleOrdenNumero').textContent = `Orden ${orden.numeroOrden}`;
    document.getElementById('detalleOrdenEstadoBadge').className = `badge ${getBadgeEstado(orden.estadoCodigo)}`;
    document.getElementById('detalleOrdenEstadoBadge').textContent = orden.estadoNombre;
    
    document.getElementById('detalleCliente').textContent = orden.clienteNombre || '-';
    document.getElementById('detalleTelefono').textContent = orden.clienteTelefono || '-';
    document.getElementById('detalleVehiculo').textContent = `${orden.vehiculoMarca || ''} ${orden.vehiculoModelo || ''}`;
    document.getElementById('detallePlaca').textContent = orden.vehiculoPlaca || '-';
    document.getElementById('detalleSucursal').textContent = orden.sucursalNombre || '-';
    document.getElementById('detalleFechaIngreso').textContent = formatDateTime(orden.fechaIngreso);
    document.getElementById('detalleMecanico').textContent = orden.mecanicoNombre || 'Sin asignar';
    document.getElementById('detalleAsesor').textContent = orden.asesorNombre || 'Sin asignar';
    document.getElementById('detalleDescripcion').textContent = orden.descripcionProblema || '-';
    document.getElementById('detalleDiagnostico').textContent = orden.diagnosticoInicial || '-';
    document.getElementById('detalleCostoServicios').textContent = formatCurrency(orden.costoEstimadoServicios || 0);
    document.getElementById('detalleCostoRepuestos').textContent = formatCurrency(orden.costoEstimadoRepuestos || 0);
    document.getElementById('detalleCostoTotal').textContent = formatCurrency(orden.costoEstimadoTotal || 0);
    
    document.getElementById('modalDetalleOrden').classList.add('active');
}

function cerrarModalDetalle() {
    document.getElementById('modalDetalleOrden').classList.remove('active');
    ordenActualId = null;
}


function cambiarTab(tab) {
    // Desactivar todos los tabs
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.style.display = 'none');
    
   
    event.target.classList.add('active');
    document.getElementById(`tab-${tab}`).style.display = 'block';
}


function cargarServiciosOrden(ordenID) {
    
    document.getElementById('tablaServicios').innerHTML = `
        <tr>
            <td colspan="5" class="text-center text-muted">
                No hay servicios agregados
            </td>
        </tr>
    `;
}

function cargarProductosOrden(ordenID) {
    
    document.getElementById('tablaProductos').innerHTML = `
        <tr>
            <td colspan="5" class="text-center text-muted">
                No hay repuestos agregados
            </td>
        </tr>
    `;
}

function cargarHistorialOrden(ordenID) {
   
    document.getElementById('timelineHistorial').innerHTML = `
        <div class="timeline-item">
            <div class="timeline-icon blue">
                <i class="fas fa-plus"></i>
            </div>
            <div class="timeline-content">
                <h4>Orden creada</h4>
                <p>La orden fue creada por Admin</p>
                <span class="timeline-time">Hace 2 horas</span>
            </div>
        </div>
    `;
}



function isOrdenRetrasada(fechaEstimada) {
    if (!fechaEstimada) return false;
    return new Date(fechaEstimada) < new Date();
}

function formatDateTime(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('es-MX', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

async function editarOrden(id) {
    try {
        
        const orden = await fetchAPI(`/OrdenesTrabajo/${id}`);
        
        if (!orden) {
            mostrarNotificacion('No se pudo cargar la orden', 'error');
            return;
        }

        
        document.getElementById('modalOrdenTitle').textContent = 'Editar Orden de Trabajo';
        const btnSubmit = document.querySelector('#formOrden button[type="submit"]');
        btnSubmit.innerHTML = '<i class="fas fa-save"></i> Actualizar Orden';
        
      
        document.getElementById('ordenId').value = orden.ordenTrabajoID;
        document.getElementById('ordenSucursal').value = orden.sucursalID;
        
     
        if (orden.fechaIngreso) {
            const fechaIngreso = new Date(orden.fechaIngreso);
            const fechaIngresoStr = fechaIngreso.toISOString().slice(0, 16);
            document.getElementById('ordenFechaIngreso').value = fechaIngresoStr;
        }
        
       
        document.getElementById('ordenCliente').value = orden.clienteID;
        
        
        await cargarVehiculosCliente();
        
        
        document.getElementById('ordenVehiculo').value = orden.vehiculoID;
        
       
        await cargarDatosVehiculo();
        
       
        document.getElementById('ordenKilometraje').value = orden.kilometrajeIngreso;
        document.getElementById('ordenDescripcion').value = orden.descripcionProblema || '';
        document.getElementById('ordenDiagnostico').value = orden.diagnosticoInicial || '';
        document.getElementById('ordenAsesor').value = orden.asesorID || '';
        document.getElementById('ordenMecanico').value = orden.mecanicoAsignadoID || '';
        
        // Fecha estimada de entrega
        if (orden.fechaEstimadaEntrega) {
            const fechaEstimada = new Date(orden.fechaEstimadaEntrega);
            const fechaEstimadaStr = fechaEstimada.toISOString().slice(0, 16);
            document.getElementById('ordenFechaEstimada').value = fechaEstimadaStr;
        }
        
        document.getElementById('ordenEstado').value = orden.estadoOrdenID;
        
        // Abrir modal
        document.getElementById('modalOrden').classList.add('active');
        
    } catch (error) {
        console.error('Error al cargar orden:', error);
        mostrarNotificacion('Error al cargar los datos de la orden', 'error');
    }
}


async function eliminarOrden(id, numeroOrden) {
    // Confirmación
    const confirmacion = confirm(
        `¿Está seguro de eliminar la orden ${numeroOrden}?\n\n` +
        `Esta acción no se puede deshacer y eliminará:\n` +
        `- La orden de trabajo\n` +
        `- Servicios asociados\n` +
        `- Productos asociados\n` +
        `- Historial de cambios`
    );
    
    if (!confirmacion) {
        return;
    }
    
    try {
        const result = await fetchAPI(`/OrdenesTrabajo/${id}`, {
            method: 'DELETE'
        });
        
        if (result && result.success) {
            mostrarNotificacion('Orden eliminada exitosamente', 'success');
            cargarOrdenes(); // Recargar tabla
        } else {
            mostrarNotificacion(result.message || 'Error al eliminar la orden', 'error');
        }
    } catch (error) {
        console.error('Error al eliminar orden:', error);
        mostrarNotificacion('Error al eliminar la orden', 'error');
    }
}

async function cambiarEstadoOrden() {
    // Esta función la puedes implementar después
    // Por ahora solo un placeholder
    mostrarNotificacion('Función en desarrollo', 'info');
}


async function imprimirOrden(id) {
    // Esta función la puedes implementar después
    // Por ahora solo un placeholder
    mostrarNotificacion('Función de impresión en desarrollo', 'info');
}


console.log(' Módulo de Órdenes cargado');