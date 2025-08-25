// Configuración de Supabase
const SUPABASE_URL = 'https://iouclhdwsrnwpgisuptb.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlvdWNsaGR3c3Jud3BnaXN1cHRiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNDA1MzcsImV4cCI6MjA2OTkxNjUzN30.pSwYpr4YiqzBv2RLQbIqTPOzvO6kF52UQbMPoXSxCVc';

// Clase para gestionar la conexión con Supabase
class SupabaseManager {
    constructor() {
        this.supabaseUrl = SUPABASE_URL;
        this.supabaseKey = SUPABASE_KEY;
    }

    // Obtener productos desde Supabase
    async obtenerProductos() {
        try {
            const response = await fetch(`${this.supabaseUrl}/rest/v1/productos?select=*`, {
                headers: {
                    'apikey': this.supabaseKey,
                    'Authorization': `Bearer ${this.supabaseKey}`
                }
            });
            
            if (!response.ok) {
                throw new Error('Error al obtener productos');
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error:', error);
            // En caso de error, usar datos de ejemplo
            return [
                {
                    id: 1,
                    nombre: "iPhone 13",
                    precio: 999,
                    imagen: "https://images.unsplash.com/photo-1616348436168-de43ad0db179?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
                    descripcion: "El último iPhone con potente chip A15 Bionic",
                    stock: 10
                },
                {
                    id: 2,
                    nombre: "Samsung Galaxy S21",
                    precio: 899,
                    imagen: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
                    descripcion: "Excelente Android con cámara profesional",
                    stock: 15
                }
            ];
        }
    }

    // Registrar un nuevo usuario en Supabase
    async registrarUsuario(nombre, email, password) {
        try {
            // En una implementación real, aquí usarías la autenticación de Supabase
            // Por ahora simulamos el registro
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            
            // Verificar si el usuario ya existe
            if (users.some(u => u.email === email)) {
                return { success: false, error: 'El usuario ya existe' };
            }
            
            // Crear nuevo usuario
            const newUser = {
                id: Date.now(),
                nombre,
                email,
                password
            };
            
            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));
            
            return { success: true, user: newUser };
        } catch (error) {
            console.error('Error al registrar usuario:', error);
            return { success: false, error: error.message };
        }
    }

    // Iniciar sesión (simulado para este ejemplo)
    async iniciarSesion(email, password) {
        try {
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const user = users.find(u => u.email === email && u.password === password);
            
            if (user) {
                return { success: true, user };
            } else {
                return { success: false, error: 'Credenciales incorrectas' };
            }
        } catch (error) {
            console.error('Error al iniciar sesión:', error);
            return { success: false, error: error.message };
        }
    }

    // Guardar carrito en Supabase (simulado)
    async guardarCarrito(userId, carrito) {
        try {
            // En una implementación real, guardarías en la tabla de carritos de Supabase
            localStorage.setItem(`carrito_${userId}`, JSON.stringify(carrito));
            return { success: true };
        } catch (error) {
            console.error('Error al guardar carrito:', error);
            return { success: false, error: error.message };
        }
    }

    // Cargar carrito desde Supabase (simulado)
    async cargarCarrito(userId) {
        try {
            const carrito = localStorage.getItem(`carrito_${userId}`);
            return carrito ? JSON.parse(carrito) : [];
        } catch (error) {
            console.error('Error al cargar carrito:', error);
            return [];
        }
    }
}

// Clase para gestionar el carrito con setters y getters
class CarritoManager {
    constructor() {
        this.supabaseManager = new SupabaseManager();
        this._carrito = [];
        this.userId = null;
    }

    // Setter para el usuario actual
    set usuario(user) {
        this.userId = user ? user.id : null;
        this.cargarCarritoUsuario();
    }

    // Getter para el carrito
    get carrito() {
        return this._carrito;
    }

    // Setter para el carrito
    set carrito(nuevoCarrito) {
        this._carrito = nuevoCarrito;
        this.guardarCarritoUsuario();
        this.actualizarUI();
    }

    // Cargar carrito del usuario actual
    async cargarCarritoUsuario() {
        if (this.userId) {
            this._carrito = await this.supabaseManager.cargarCarrito(this.userId);
        } else {
            // Cargar carrito anónimo
            const carritoAnonimo = localStorage.getItem('carrito_anonimo');
            this._carrito = carritoAnonimo ? JSON.parse(carritoAnonimo) : [];
        }
        this.actualizarUI();
    }

    // Guardar carrito del usuario actual
    async guardarCarritoUsuario() {
        if (this.userId) {
            await this.supabaseManager.guardarCarrito(this.userId, this._carrito);
        } else {
            // Guardar carrito anónimo
            localStorage.setItem('carrito_anonimo', JSON.stringify(this._carrito));
        }
    }

    // Agregar producto al carrito
    async agregarProducto(producto, cantidad = 1) {
        const productoExistente = this._carrito.find(item => item.id === producto.id);
        
        if (productoExistente) {
            productoExistente.cantidad += cantidad;
        } else {
            this._carrito.push({
                id: producto.id,
                nombre: producto.nombre,
                precio: producto.precio,
                imagen: producto.imagen,
                cantidad: cantidad
            });
        }
        
        await this.guardarCarritoUsuario();
        this.actualizarUI();
        this.mostrarNotificacion(`${producto.nombre} agregado al carrito`);
    }

    // Eliminar producto del carrito
    async eliminarProducto(id) {
        this._carrito = this._carrito.filter(item => item.id !== id);
        await this.guardarCarritoUsuario();
        this.actualizarUI();
    }

    // Actualizar cantidad de un producto
    async actualizarCantidad(id, nuevaCantidad) {
        const producto = this._carrito.find(item => item.id === id);
        if (producto) {
            producto.cantidad = nuevaCantidad;
            if (producto.cantidad <= 0) {
                await this.eliminarProducto(id);
            } else {
                await this.guardarCarritoUsuario();
                this.actualizarUI();
            }
        }
    }

    // Obtener el total del carrito
    getTotal() {
        return this._carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);
    }

    // Obtener la cantidad total de productos
    getCantidadTotal() {
        return this._carrito.reduce((total, item) => total + item.cantidad, 0);
    }

    // Vaciar el carrito
    async vaciarCarrito() {
        this._carrito = [];
        await this.guardarCarritoUsuario();
        this.actualizarUI();
    }

    // Actualizar la interfaz de usuario del carrito
    actualizarUI() {
        const contador = document.getElementById('carrito-contador');
        const listaCarrito = document.getElementById('lista-carrito');
        const totalCarrito = document.getElementById('total-carrito');
        const carritoVacio = document.getElementById('carrito-vacio');
        const carritoContenido = document.getElementById('carrito-contenido');

        // Actualizar contador
        if (contador) {
            contador.textContent = this.getCantidadTotal();
        }

        // Actualizar lista
        if (listaCarrito && carritoVacio && carritoContenido) {
            if (this._carrito.length === 0) {
                carritoVacio.style.display = 'block';
                carritoContenido.style.display = 'none';
            } else {
                carritoVacio.style.display = 'none';
                carritoContenido.style.display = 'block';
                
                listaCarrito.innerHTML = '';
                this._carrito.forEach(item => {
                    const li = document.createElement('li');
                    li.className = 'carrito-item';
                    li.innerHTML = `
                        <img src="${item.imagen}" alt="${item.nombre}">
                        <div class="carrito-info">
                            <div>${item.nombre}</div>
                            <div class="carrito-precio">$${item.precio} x ${item.cantidad}</div>
                        </div>
                        <div class="carrito-cantidad">
                            <button onclick="carritoManager.actualizarCantidad(${item.id}, ${item.cantidad - 1})">-</button>
                            <span>${item.cantidad}</span>
                            <button onclick="carritoManager.actualizarCantidad(${item.id}, ${item.cantidad + 1})">+</button>
                        </div>
                        <div class="carrito-eliminar" onclick="carritoManager.eliminarProducto(${item.id})">
                            <i class="fas fa-trash"></i>
                        </div>
                    `;
                    listaCarrito.appendChild(li);
                });
                
                // Actualizar total
                if (totalCarrito) {
                    totalCarrito.textContent = `$${this.getTotal().toFixed(2)}`;
                }
            }
        }
    }

    // Mostrar notificación
    mostrarNotificacion(mensaje) {
        // Crear elemento de notificación
        const notificacion = document.createElement('div');
        notificacion.className = 'position-fixed bottom-0 end-0 m-3 p-3 bg-success text-white rounded shadow';
        notificacion.style.zIndex = '1050';
        notificacion.textContent = mensaje;
        
        document.body.appendChild(notificacion);
        
        // Eliminar después de 3 segundos
        setTimeout(() => {
            if (document.body.contains(notificacion)) {
                document.body.removeChild(notificacion);
            }
        }, 3000);
    }
}

// Clase para gestionar usuarios
class UserManager {
    constructor() {
        this.supabaseManager = new SupabaseManager();
        this.currentUser = null;
    }

    // Iniciar sesión
    async login(email, password) {
        const resultado = await this.supabaseManager.iniciarSesion(email, password);
        
        if (resultado.success) {
            this.currentUser = resultado.user;
            localStorage.setItem('currentUser', JSON.stringify(resultado.user));
            return true;
        }
        
        return false;
    }

    // Registrar nuevo usuario
    async register(nombre, email, password) {
        const resultado = await this.supabaseManager.registrarUsuario(nombre, email, password);
        
        if (resultado.success) {
            this.currentUser = resultado.user;
            localStorage.setItem('currentUser', JSON.stringify(resultado.user));
            return true;
        }
        
        return false;
    }

    // Cerrar sesión
    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
    }

    // Verificar si hay una sesión activa
    checkAuth() {
        const user = localStorage.getItem('currentUser');
        if (user) {
            this.currentUser = JSON.parse(user);
            return true;
        }
        return false;
    }
}

// Función para cargar productos en la página
async function cargarProductos() {
    const supabaseManager = new SupabaseManager();
    const productos = await supabaseManager.obtenerProductos();
    
    const container = document.getElementById('productos-container');
    if (!container) return;
    
    container.innerHTML = '';

    productos.forEach(producto => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${producto.imagen}" alt="${producto.nombre}">
            <h3>${producto.nombre}</h3>
            <p>$${producto.precio}</p>
            <p>${producto.descripcion || ''}</p>
            ${producto.stock !== undefined ? `<p>Stock: ${producto.stock}</p>` : ''}
            <button class="btn-agregar" onclick="carritoManager.agregarProducto(${JSON.stringify(producto).replace(/"/g, '&quot;')})">
                Agregar al carrito
            </button>
        `;
        container.appendChild(card);
    });
}

// Función para mostrar/ocultar secciones según autenticación
function actualizarVista() {
    const loginSection = document.getElementById('login-section');
    const mainContent = document.getElementById('main-content');
    const userInfo = document.getElementById('user-info');
    const userAvatar = document.getElementById('user-avatar');
    const userName = document.getElementById('user-name');

    if (userManager.checkAuth()) {
        if (loginSection) loginSection.style.display = 'none';
        if (mainContent) mainContent.style.display = 'block';
        if (userInfo) userInfo.style.display = 'flex';
        
        // Mostrar información del usuario
        if (userAvatar && userName) {
            const inicial = userManager.currentUser.nombre.charAt(0).toUpperCase();
            userAvatar.textContent = inicial;
            userName.textContent = userManager.currentUser.nombre;
        }
        
        // Actualizar carrito con el usuario actual
        carritoManager.usuario = userManager.currentUser;
    } else {
        if (loginSection) loginSection.style.display = 'block';
        if (mainContent) mainContent.style.display = 'none';
        if (userInfo) userInfo.style.display = 'none';
        
        // Usar carrito anónimo
        carritoManager.usuario = null;
    }
}

// Instanciar managers
const carritoManager = new CarritoManager();
const userManager = new UserManager();