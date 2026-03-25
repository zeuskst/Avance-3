

const API_URL = 'https://localhost:7165/api';


document.addEventListener('DOMContentLoaded', function() {
    verificarAutenticacion();
    cargarDatosUsuario();
    cargarDashboard();
    initSidebar();
    initCharts();
});

function verificarAutenticacion() {
    const token = localStorage.getItem('token');
    const usuario = localStorage.getItem('usuario');
    
    if (!token || !usuario) {
        window.location.href = 'index.html';
        return;
    }
    
    const userData = JSON.parse(usuario);
    
  
    if (userData.rol !== 'SuperAdmin' && userData.rol !== 'Administrador') {
        alert('No tienes permisos para acceder a esta página');
        window.location.href = 'index.html';
        return;
    }
}

function cargarDatosUsuario() {
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    document.getElementById('userName').textContent = usuario.nombreCompleto;
}



async function fetchAPI(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers
    };
    
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers
        });
        
        if (response.status === 401) {
            alert('Sesión expirada. Por favor, inicia sesión nuevamente.');
            cerrarSesion();
            return null;
        }
        
        if (!response.ok) {
            throw new Error(`Error: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error en API:', error);
        mostrarNotificacion('Error al conectar con el servidor', 'error');
        return null;
    }
}



async function cargarDashboard() {
    try {
      
        await cargarEstadisticas();
        
      
        await cargarActividadReciente();
        
        
        await cargarTopSucursales();
        
    } catch (error) {
        console.error('Error al cargar dashboard:', error);
    }
}

async function cargarEstadisticas() {
    
    
   
    const stats = {
        ordenesActivas: 24,
        ventasMes: 85420,
        totalClientes: 156,
        totalSucursales: 3
    };
    
    document.getElementById('ordenesActivas').textContent = stats.ordenesActivas;
    document.getElementById('ventasMes').textContent = formatCurrency(stats.ventasMes);
    document.getElementById('totalClientes').textContent = stats.totalClientes;
    document.getElementById('totalSucursales').textContent = stats.totalSucursales;
    
    
    document.getElementById('ordenesHoy').textContent = '8';
    document.getElementById('ingresosHoy').textContent = formatCurrency(12500);
    document.getElementById('clientesNuevos').textContent = '5';
    document.getElementById('productosBajos').textContent = '12';
}

async function cargarActividadReciente() {
    const activityList = document.getElementById('activityList');
    

    const actividades = [
        {
            tipo: 'orden',
            titulo: 'Nueva orden de trabajo',
            descripcion: 'OT-001-20240322-000001 - Juan Pérez',
            tiempo: 'Hace 5 minutos',
            icon: 'clipboard-list',
            color: 'blue'
        },
        {
            tipo: 'pago',
            titulo: 'Pago recibido',
            descripcion: 'FAC-001-20240322-000015 - $2,500',
            tiempo: 'Hace 15 minutos',
            icon: 'dollar-sign',
            color: 'green'
        },
        {
            tipo: 'alerta',
            titulo: 'Stock bajo',
            descripcion: 'Aceite 5W-30 - Solo 3 unidades',
            tiempo: 'Hace 1 hora',
            icon: 'exclamation-triangle',
            color: 'orange'
        }
    ];
    
    activityList.innerHTML = actividades.map(act => `
        <div class="activity-item">
            <div class="activity-icon ${act.color}">
                <i class="fas fa-${act.icon}"></i>
            </div>
            <div class="activity-content">
                <h4>${act.titulo}</h4>
                <p>${act.descripcion}</p>
            </div>
            <div class="activity-time">${act.tiempo}</div>
        </div>
    `).join('');
}

async function cargarTopSucursales() {
    const tbody = document.getElementById('topSucursales');
    
   
    const sucursales = [
        { nombre: 'Taller Central', ciudad: 'Tuxtla Gutiérrez', ordenes: 45, ventas: 125000, crecimiento: 23 },
        { nombre: 'Sucursal Norte', ciudad: 'San Cristóbal', ordenes: 32, ventas: 89000, crecimiento: 15 },
        { nombre: 'Sucursal Sur', ciudad: 'Tapachula', ordenes: 28, ventas: 67000, crecimiento: -5 }
    ];
    
    tbody.innerHTML = sucursales.map(suc => `
        <tr>
            <td><strong>${suc.nombre}</strong></td>
            <td>${suc.ciudad}</td>
            <td>${suc.ordenes}</td>
            <td>${formatCurrency(suc.ventas)}</td>
            <td>
                <span class="badge ${suc.crecimiento > 0 ? 'success' : 'danger'}">
                    ${suc.crecimiento > 0 ? '+' : ''}${suc.crecimiento}%
                </span>
            </td>
        </tr>
    `).join('');
}



let ventasChart, estadosChart;

function initCharts() {
    
    const ctxVentas = document.getElementById('ventasChart');
    if (ctxVentas) {
        ventasChart = new Chart(ctxVentas, {
            type: 'line',
            data: {
                labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
                datasets: [{
                    label: 'Ventas 2024',
                    data: [45000, 52000, 48000, 61000, 58000, 72000, 68000, 75000, 82000, 78000, 85000, 90000],
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + (value / 1000) + 'k';
                            }
                        }
                    }
                }
            }
        });
    }
    
 
    const ctxEstados = document.getElementById('estadosChart');
    if (ctxEstados) {
        estadosChart = new Chart(ctxEstados, {
            type: 'doughnut',
            data: {
                labels: ['En Proceso', 'Completadas', 'Pendientes', 'Canceladas'],
                datasets: [{
                    data: [24, 45, 12, 3],
                    backgroundColor: [
                        '#6366f1',
                        '#10b981',
                        '#f59e0b',
                        '#ef4444'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
}


function initSidebar() {
    const navItems = document.querySelectorAll('.nav-item[data-page]');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            const page = this.getAttribute('data-page');
            
           
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            
            cambiarPagina(page);
        });
    });
    
  
    const mobileToggle = document.getElementById('mobileToggle');
    const sidebar = document.getElementById('sidebar');
    
    if (mobileToggle) {
        mobileToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }
}

function cambiarPagina(page) {
   
    const pages = document.querySelectorAll('.page-content');
    pages.forEach(p => p.style.display = 'none');
    
    
    const currentPage = document.getElementById(`page-${page}`);
    if (currentPage) {
        currentPage.style.display = 'block';
    }
    
    
    const titles = {
        'dashboard': 'Dashboard',
        'sucursales': 'Sucursales',
        'ordenes': 'Órdenes de Trabajo',
        'clientes': 'Clientes',
        'vehiculos': 'Vehículos',
        'empleados': 'Empleados',
        'usuarios': 'Usuarios',
        'inventario': 'Inventario',
        'servicios': 'Servicios',
        'productos': 'Productos',
        'reportes': 'Reportes',
        'configuracion': 'Configuración'
    };

    
    document.querySelector('.page-title').textContent = titles[page] || 'Dashboard';
    
     switch(page) {
        case 'sucursales':
            cargarSucursales();
            break;
        case 'ordenes':
            cargarOrdenes();
            break;
        case 'clientes':
            cargarClientes();
            break;
        case 'inventario':
            cargarInventario();
            break;
    }
}



function cerrarSesion() {
    
    event.preventDefault();
    
    if (confirm('¿Estás seguro que deseas cerrar sesión?')) {
      
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        
      
        mostrarNotificacion('Sesión cerrada correctamente', 'success');
        
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
    
    return false;
}



function formatCurrency(value) {
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        minimumFractionDigits: 0
    }).format(value);
}

function formatDate(date) {
    return new Intl.DateTimeFormat('es-MX', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }).format(new Date(date));
}

function mostrarNotificacion(mensaje, tipo = 'info') {
    const notificacion = document.createElement('div');
    notificacion.className = `notificacion notificacion-${tipo}`;
    
    const iconos = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    const colores = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6'
    };
    
    notificacion.innerHTML = `
        <i class="fas ${iconos[tipo]}"></i>
        <span>${mensaje}</span>
    `;
    
    notificacion.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colores[tipo]};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        z-index: 9999;
        display: flex;
        align-items: center;
        gap: 10px;
        animation: slideInRight 0.3s ease;
        font-weight: 500;
    `;
    
    document.body.appendChild(notificacion);
    
    setTimeout(() => {
        notificacion.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notificacion.remove(), 300);
    }, 3000);
}



const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

console.log(' Dashboard cargado correctamente');