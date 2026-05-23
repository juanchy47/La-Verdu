// ==========================================
// MODULO DE VENTAS - Conexión con Balanza
// ==========================================

// Función para mostrar el usuario logueado
function mostrarUsuarioLogueado() {
    const usuarioAutenticado = sessionStorage.getItem('usuarioAutenticado');
    const elementoUsuario = document.getElementById('usuario-logueado');
    
    if (usuarioAutenticado && elementoUsuario) {
        elementoUsuario.textContent = usuarioAutenticado;
        console.log(`✅ Usuario conectado: ${usuarioAutenticado}`);
    } else if (!usuarioAutenticado) {
        // Si no hay usuario autenticado, redirigir al login
        console.warn('⚠️ No hay usuario autenticado. Redirigiendo a login...');
        window.location.href = '../index.html';
    }
}

// ==========================================
// MODULO DE VENTAS - Gestión de Orden
// ==========================================

// Array para almacenar los items de la orden
let orderItems = [];

document.addEventListener('DOMContentLoaded', function() {
    // Mostrar el usuario logueado
    mostrarUsuarioLogueado();
    
    // Inicializar la conexión con el servidor de balanza
    inicializarBalanza();
    
    // Inicializar los listeners de los productos
    inicializarProductos();
});

// Función para inicializar la conexión con Socket.io de la balanza
function inicializarBalanza() {
    // Conectar con el servidor Socket.io que ejecuta en el puerto 3000
    const socket = io('http://localhost:3000', {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5
    });

    const elementoPeso = document.getElementById('pos-scale-weight');

    // Cuando la conexión se establece
    socket.on('connect', () => {
        console.log('✅ Conectado al servidor de balanza');
    });

    // Recibir el peso de la balanza en tiempo real
    socket.on('peso_balanza', (peso) => {
        if (elementoPeso) {
            // Formatear el peso a 3 decimales
            elementoPeso.textContent = `${peso.toFixed(3)} kg`;
            console.log(`Peso actualizado: ${peso.toFixed(3)} kg`);
        }
    });

    // Manejar errores de conexión
    socket.on('connect_error', (error) => {
        console.error('❌ Error de conexión con balanza:', error.message);
        if (elementoPeso) {
            elementoPeso.textContent = 'Sin conexión';
            elementoPeso.classList.add('text-red-500');
        }
    });

    // Cuando se desconecta
    socket.on('disconnect', () => {
        console.warn('⚠️ Desconectado del servidor de balanza');
        if (elementoPeso) {
            elementoPeso.textContent = 'Desconectado';
            elementoPeso.classList.remove('text-[#27ae60]');
            elementoPeso.classList.add('text-gray-400');
        }
    });
}

// ==========================================
// FUNCIONES PARA GESTIÓN DE PRODUCTOS Y ORDEN
// ==========================================

// Función para inicializar los listeners de los productos
function inicializarProductos() {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        card.addEventListener('click', function() {
            const producto = this.dataset.producto;
            const precio = parseFloat(this.dataset.precio);
            const emoji = this.dataset.emoji;
            
            const peso = obtenerPesoActual();
            
            if (peso === 0) {
                alert('⚠️ El peso en la balanza debe ser mayor a 0');
                return;
            }
            
            // Agregar el item a la orden
            agregarItemAOrden(producto, precio, peso, emoji);
        });
    });
}

// Función para obtener el peso actual desde el elemento HTML
function obtenerPesoActual() {
    const elementoPeso = document.getElementById('pos-scale-weight');
    if (elementoPeso) {
        const texto = elementoPeso.textContent;
        const peso = parseFloat(texto.replace(' kg', ''));
        return isNaN(peso) ? 0 : peso;
    }
    return 0;
}

// Función para agregar un item a la orden
function agregarItemAOrden(producto, precio, peso, emoji) {
    const subtotal = (peso * precio);
    
    // Crear objeto del item
    const item = {
        id: Date.now(),
        producto: producto,
        precio: precio,
        peso: peso,
        subtotal: subtotal,
        emoji: emoji
    };
    
    // Agregar a la lista de items
    orderItems.push(item);
    
    console.log(`✅ Producto agregado: ${producto} - ${peso.toFixed(3)} kg x $${precio} = $${subtotal.toFixed(2)}`);
    
    // Actualizar la visualización
    actualizarVisualización();
}

// Función para actualizar la visualización de la orden
function actualizarVisualización() {
    const itemsOrderDiv = document.getElementById('items-order');
    
    // Limpiar los items actuales
    itemsOrderDiv.innerHTML = '';
    
    // Agregar cada item a la visualización
    orderItems.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'flex justify-between items-center mb-4 p-3 bg-[#e9ecef] rounded-lg';
        itemDiv.innerHTML = `
            <div>
                <div class="font-bold text-[#2c3e50]">${item.emoji} ${item.producto}</div>
                <div class="text-sm text-gray-500">${item.peso.toFixed(3)} kg x $${item.precio.toFixed(2)}</div>
            </div>
            <div class="flex items-center gap-4">
                <span class="font-bold text-[#2c3e50]">$${item.subtotal.toFixed(2)}</span>
                <button class="w-8 h-8 rounded text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors" onclick="eliminarItem(${item.id})">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `;
        itemsOrderDiv.appendChild(itemDiv);
    });
    
    // Actualizar los totales
    actualizarTotales();
}

// Función para eliminar un item de la orden
function eliminarItem(itemId) {
    orderItems = orderItems.filter(item => item.id !== itemId);
    actualizarVisualización();
}

// Función para actualizar los totales
function actualizarTotales() {
    const subtotal = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
    const iva = subtotal * 0.10;
    const total = subtotal + iva;
    
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('iva').textContent = `$${iva.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
}
