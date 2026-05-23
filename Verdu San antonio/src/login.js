// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    // Obtener referencias a los elementos del formulario
    const form = document.querySelector('form');
    const userInput = document.querySelector('input[type="text"]');
    const passwordInput = document.querySelector('input[type="password"]');
    const btnIngresar = document.querySelector('.btn-ingresar');

    // Credenciales válidas (puede ser reemplazado con una llamada a API)
    const VALID_USERNAME = 'admin';
    const VALID_PASSWORD = '12345';

    // Manejar el envío del formulario
    if (btnIngresar) {
        btnIngresar.addEventListener('click', function(e) {
            e.preventDefault();
            validarLogin();
        });
    }

    // También permitir envío con Enter en los campos de entrada
    if (userInput) {
        userInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                validarLogin();
            }
        });
    }

    if (passwordInput) {
        passwordInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                validarLogin();
            }
        });
    }

    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            validarLogin();
        });
    }

    // Función para validar el login
    function validarLogin() {
        const username = userInput.value.trim();
        const password = passwordInput.value;

        // Validar que los campos no estén vacíos
        if (!username || !password) {
            mostrarError('Usuario y contraseña son requeridos');
            return;
        }

        // Validar credenciales
        if (username === VALID_USERNAME && password === VALID_PASSWORD) {
            // Login exitoso
            autenticarUsuario(username);
        } else {
            mostrarError('Usuario o contraseña incorrectos');
            passwordInput.value = ''; // Limpiar campo de contraseña
        }
    }

    // Función para autenticar al usuario
    function autenticarUsuario(username) {
        // Guardar información del usuario en sessionStorage
        sessionStorage.setItem('usuarioAutenticado', username);
        sessionStorage.setItem('tiempoLogin', new Date().toISOString());

        // Redirigir a la página de ventas
        window.location.href = 'ventas/ventas.html';
    }

    // Función para mostrar errores
    function mostrarError(mensaje) {
        alert(mensaje); // Puede ser mejorado con un sistema de notificaciones más elegante
        userInput.focus();
    }
});
