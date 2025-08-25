// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', async function() {
    // Cargar productos desde Supabase
    await cargarProductos();
    
    // Actualizar vista según autenticación
    actualizarVista();
    
    // Actualizar UI del carrito
    carritoManager.actualizarUI();
    
    // Configurar evento para el botón del carrito
    const carritoBtn = document.getElementById('carrito-btn');
    if (carritoBtn) {
        carritoBtn.addEventListener('click', function() {
            const carritoModal = new bootstrap.Modal(document.getElementById('carritoModal'));
            carritoModal.show();
        });
    }
    
    // Configurar formulario de inicio de sesión
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            if (await userManager.login(email, password)) {
                actualizarVista();
            } else {
                alert('Credenciales incorrectas. Intenta nuevamente.');
            }
        });
    }
    
    // Configurar enlace de registro
    const registerLink = document.getElementById('register-link');
    if (registerLink) {
        registerLink.addEventListener('click', async function(e) {
            e.preventDefault();
            const nombre = prompt('Ingresa tu nombre:');
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            if (nombre && email && password) {
                if (await userManager.register(nombre, email, password)) {
                    actualizarVista();
                } else {
                    alert('El correo electrónico ya está registrado.');
                }
            } else {
                alert('Por favor completa todos los campos.');
            }
        });
    }
    
    // Configurar botón de cerrar sesión
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            userManager.logout();
            actualizarVista();
        });
    }
    
    // Configurar botón de finalizar compra
    const finalizarCompraBtn = document.getElementById('finalizar-compra');
    if (finalizarCompraBtn) {
        finalizarCompraBtn.addEventListener('click', function() {
            if (carritoManager.getCantidadTotal() > 0) {
                alert('¡Compra realizada con éxito!');
                carritoManager.vaciarCarrito();
                const carritoModal = bootstrap.Modal.getInstance(document.getElementById('carritoModal'));
                carritoModal.hide();
            }
        });
    }
});