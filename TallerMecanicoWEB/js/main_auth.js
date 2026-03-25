

const API_URL = 'https://localhost:7165/api';  



document.querySelector('.login-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const usuario = this.querySelector('input[type="text"]').value;
    const password = this.querySelector('input[type="password"]').value;
    const btnLogin = this.querySelector('button[type="submit"]');
    
    
    btnLogin.disabled = true;
    btnLogin.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Iniciando sesión...';
    
    try {
        const response = await fetch(`${API_URL}/Auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: usuario,
                password: password
            })
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
           
            console.log('Login exitoso:', data);
            
           
            localStorage.setItem('token', data.token);
            localStorage.setItem('usuario', JSON.stringify(data.usuario));
            
            
            mostrarNotificacion('¡Bienvenido ' + data.usuario.nombreCompleto + '!', 'success');
            
            
            setTimeout(() => {
                cerrarLogin();
                
               
                redirigirSegunRol(data.usuario.rol);
            }, 1500);
            
        } else {
           
            mostrarNotificacion(data.message || 'Usuario o contraseña incorrectos', 'error');
            btnLogin.disabled = false;
            btnLogin.innerHTML = '<i class="fas fa-sign-in-alt"></i> Iniciar Sesión';
        }
        
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al conectar con el servidor', 'error');
        btnLogin.disabled = false;
        btnLogin.innerHTML = '<i class="fas fa-sign-in-alt"></i> Iniciar Sesión';
    }
});



function redirigirSegunRol(rol) {
    switch(rol) {
        case 'SuperAdmin':
            window.location.href = 'dashboard-admin.html';
            break;
        case 'Administrador':
            window.location.href = 'dashboard-admin.html';
            break;
        case 'Asesor':
            window.location.href = 'dashboard-asesor.html';
            break;
        case 'Mecánico':
            window.location.href = 'dashboard-mecanico.html';
            break;
        case 'Cajero':
            window.location.href = 'dashboard-cajero.html';
            break;
        case 'Cliente':
            window.location.href = 'portal-cliente.html';
            break;
        default:
            window.location.href = 'dashboard.html';
    }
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



function verificarSesion() {
    const token = localStorage.getItem('token');
    const usuario = localStorage.getItem('usuario');
    
    if (token && usuario) {
        
        const userData = JSON.parse(usuario);
        console.log('Usuario ya logueado:', userData);
        
     
    }
}


document.addEventListener('DOMContentLoaded', verificarSesion);



function cerrarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    window.location.href = 'index.html';
}



async function fetchConAuth(url, options = {}) {
    const token = localStorage.getItem('token');
    
    if (!token) {
        window.location.href = 'index.html';
        return;
    }
    
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers
    };
    
    try {
        const response = await fetch(url, { ...options, headers });
        
        if (response.status === 401) {
            // Token expirado o inválido
            mostrarNotificacion('Sesión expirada. Por favor, inicia sesión nuevamente.', 'warning');
            setTimeout(() => {
                cerrarSesion();
            }, 2000);
            return null;
        }
        
        return response;
    } catch (error) {
        console.error('Error en fetch:', error);
        mostrarNotificacion('Error de conexión', 'error');
        return null;
    }
}




document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const targetSection = document.querySelector(targetId);
        
        if (targetSection) {
            targetSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
        
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        this.classList.add('active');
    });
});


window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.background = 'rgba(255, 255, 255, 0.98)';
        navbar.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        navbar.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
    }
});


function mostrarLogin() {
    const modal = document.getElementById('loginModal');
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function cerrarLogin() {
    const modal = document.getElementById('loginModal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

document.getElementById('loginModal').addEventListener('click', function(e) {
    if (e.target === this) {
        cerrarLogin();
    }
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        cerrarLogin();
    }
});

function mostrarDemo() {
    mostrarNotificacion('¡Próximamente! La demo interactiva estará disponible pronto.', 'info');
}


document.querySelector('.hamburger').addEventListener('click', function() {
    const navMenu = document.querySelector('.nav-menu');
    this.classList.toggle('active');
    
    if (navMenu.style.display === 'flex') {
        navMenu.style.display = 'none';
    } else {
        navMenu.style.display = 'flex';
        navMenu.style.flexDirection = 'column';
        navMenu.style.position = 'absolute';
        navMenu.style.top = '100%';
        navMenu.style.left = '0';
        navMenu.style.right = '0';
        navMenu.style.background = 'white';
        navMenu.style.padding = '1rem';
        navMenu.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    }
});

console.log(' Sistema de autenticación cargado');
console.log(' API URL:', API_URL);