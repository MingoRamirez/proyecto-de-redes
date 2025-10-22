// config.js - Configuración global
const Config = {
    // Rutas de las páginas
    PAGES: {
        INICIO: 'inicio.html',
        LOGIN: 'login.html',
        CURSO: 'curso.html' // Puedes crear esta después
    },
    
    // Mensajes del sistema
    MESSAGES: {
        REGISTER_SUCCESS: '¡Registro exitoso! Bienvenido/a',
        REGISTER_ERROR: 'Error al registrar usuario',
        LOGIN_SUCCESS: '¡Inicio de sesión exitoso!',
        LOGIN_ERROR: 'Email o contraseña incorrectos',
        EMAIL_EXISTS: 'Este email ya está registrado',
        PASSWORD_MISMATCH: 'Las contraseñas no coinciden',
        PASSWORD_TOO_SHORT: 'La contraseña debe tener al menos 6 caracteres',
        REQUIRED_FIELDS: 'Todos los campos son requeridos'
    },
    
    // Configuración de la base de datos
    DB: {
        NAME: 'cursos_redes.db',
        VERSION: '1.0'
    }
};