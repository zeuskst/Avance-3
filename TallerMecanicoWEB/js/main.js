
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



document.querySelector('.login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const usuario = this.querySelector('input[type="text"]').value;
    const password = this.querySelector('input[type="password"]').value;
    
   
    console.log('Intentando login...', { usuario, password });
    
    
    
    
    setTimeout(() => {
        alert('¡Login exitoso! (Simulado)');
        cerrarLogin();
        
    }, 1000);
});



function mostrarDemo() {
    alert('¡Próximamente! La demo interactiva estará disponible pronto.');
    // Aquí podrías abrir un video o una presentación
}



const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);


document.addEventListener('DOMContentLoaded', function() {
    const cards = document.querySelectorAll('.servicio-card, .testimonio-card, .caracteristica-item');
    
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(50px)';
        card.style.transition = 'all 0.6s ease';
        observer.observe(card);
    });
});



function animateValue(element, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const value = Math.floor(progress * (end - start) + start);
        element.textContent = value.toLocaleString();
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}


const statsObserver = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statNumbers = entry.target.querySelectorAll('.stat-number');
            statNumbers.forEach(stat => {
                const finalValue = parseInt(stat.textContent.replace(/[^0-9]/g, ''));
                if (finalValue > 0) {
                    animateValue(stat, 0, finalValue, 2000);
                }
            });
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

document.addEventListener('DOMContentLoaded', function() {
    const heroStats = document.querySelector('.hero-stats');
    if (heroStats) {
        statsObserver.observe(heroStats);
    }
});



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



function createParticles() {
    const heroParticles = document.querySelector('.hero-particles');
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'absolute';
        particle.style.width = Math.random() * 5 + 'px';
        particle.style.height = particle.style.width;
        particle.style.background = 'rgba(99, 102, 241, 0.3)';
        particle.style.borderRadius = '50%';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animation = `float ${Math.random() * 3 + 2}s ease-in-out infinite`;
        particle.style.animationDelay = Math.random() * 2 + 's';
        
        heroParticles.appendChild(particle);
    }
}


document.addEventListener('DOMContentLoaded', createParticles);



document.querySelectorAll('[data-tooltip]').forEach(element => {
    element.addEventListener('mouseenter', function(e) {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = this.getAttribute('data-tooltip');
        tooltip.style.position = 'absolute';
        tooltip.style.background = 'var(--dark)';
        tooltip.style.color = 'white';
        tooltip.style.padding = '0.5rem 1rem';
        tooltip.style.borderRadius = '5px';
        tooltip.style.fontSize = '0.875rem';
        tooltip.style.zIndex = '9999';
        tooltip.style.pointerEvents = 'none';
        
        document.body.appendChild(tooltip);
        
        const rect = this.getBoundingClientRect();
        tooltip.style.top = rect.bottom + 10 + 'px';
        tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
        
        this._tooltip = tooltip;
    });
    
    element.addEventListener('mouseleave', function() {
        if (this._tooltip) {
            this._tooltip.remove();
            this._tooltip = null;
        }
    });
});



if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    console.log('El usuario prefiere modo oscuro');
    
}



document.addEventListener('DOMContentLoaded', function() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
});


function copiarAlPortapapeles(texto) {
    navigator.clipboard.writeText(texto).then(() => {
      
        const mensaje = document.createElement('div');
        mensaje.textContent = '¡Copiado!';
        mensaje.style.position = 'fixed';
        mensaje.style.bottom = '20px';
        mensaje.style.right = '20px';
        mensaje.style.background = 'var(--success)';
        mensaje.style.color = 'white';
        mensaje.style.padding = '1rem 2rem';
        mensaje.style.borderRadius = '10px';
        mensaje.style.zIndex = '9999';
        mensaje.style.animation = 'slideUp 0.3s ease';
        
        document.body.appendChild(mensaje);
        
        setTimeout(() => {
            mensaje.remove();
        }, 2000);
    });
}



let formSubmitCount = 0;
const maxSubmits = 3;

function validarRateLimit() {
    if (formSubmitCount >= maxSubmits) {
        alert('Has excedido el límite de intentos. Por favor, espera unos minutos.');
        return false;
    }
    formSubmitCount++;
    setTimeout(() => formSubmitCount--, 60000); 
    return true;
}



console.log('%c¡Hola Developer! ', 'color: #6366f1; font-size: 20px; font-weight: bold;');
console.log('%cSistema AutoPro - Gestión de Talleres Mecánicos', 'color: #64748b; font-size: 14px;');
console.log('%c¿Buscas unirte al equipo? Envía tu CV a: jobs@autopro.com', 'color: #10b981; font-size: 12px;');



function trackEvent(category, action, label) {
    console.log('Event tracked:', { category, action, label });
   
}


document.querySelectorAll('.btn-primary').forEach(btn => {
    btn.addEventListener('click', function() {
        trackEvent('Button', 'Click', 'CTA Primary');
    });
});

console.log(' JavaScript cargado correctamente');