// Espera a que el DOM (la estructura HTML) esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    // 1. Obtener todos los botones que abren modales
    const modalButtons = document.querySelectorAll('.boton-tema');

    // 2. Obtener todos los botones de cerrar ('&times;')
    const closeButtons = document.querySelectorAll('.close-button');

    // **********************************************
    // Lógica para ABRIR el modal al hacer clic en el botón
    // **********************************************
    
    modalButtons.forEach(button => {
        button.addEventListener('click', function() {
            // El atributo 'data-modal' en el botón contiene el ID del modal a abrir
            const modalId = this.getAttribute('data-modal'); 
            const modal = document.getElementById(modalId);
            
            // Mostrar el modal configurando su estilo 'display' a 'flex' (definido en CSS)
            if (modal) {
                modal.style.display = 'flex'; 
            }
        });
    });

    // **********************************************
    // Lógica para CERRAR el modal al hacer clic en 'X'
    // **********************************************
    
    closeButtons.forEach(span => {
        span.addEventListener('click', function() {
            // Encuentra el modal (el padre del span.close-button es .modal-content, y el abuelo es .modal)
            const modal = this.closest('.modal');
            
            // Ocultar el modal
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });

    // **********************************************
    // Lógica para CERRAR el modal al hacer clic FUERA del contenido
    // **********************************************
    
    window.addEventListener('click', function(event) {
        // Verifica si el elemento clickeado es un modal (es decir, el fondo oscuro)
        if (event.target.classList.contains('modal')) {
            // Ocultar ese modal específico
            event.target.style.display = 'none';
        }
    });
});


// script.js - Lógica para el modal de login
document.addEventListener('DOMContentLoaded', async function() {
    // Elementos del DOM
    const modal = document.getElementById('loginModal');
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const heroLoginBtn = document.getElementById('heroLoginBtn');
    const closeBtn = document.querySelector('.close-btn');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const tabButtons = document.querySelectorAll('.tab-btn');

    // Inicializar base de datos
    try {
        await dbManager.init();
        console.log('✅ Sistema listo');
    } catch (error) {
        console.error('❌ Error inicializando sistema:', error);
    }

    // Abrir modal
    function openModal() {
        modal.style.display = 'block';
        document.body.classList.add('modal-open');
        // Mostrar pestaña de login por defecto
        showTab('login');
    }

    // Cerrar modal
    function closeModal() {
        modal.style.display = 'none';
        document.body.classList.remove('modal-open');
        // Limpiar formularios
        loginForm.reset();
        registerForm.reset();
    }

    // Cerrar modal al hacer clic fuera del contenido
    modal.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    // Cerrar modal con la tecla ESC
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && modal.style.display === 'block') {
            closeModal();
        }
    });

    // Event listeners para abrir modal
    loginBtn.addEventListener('click', openModal);
    registerBtn.addEventListener('click', openModal);
    heroLoginBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);

    // Manejar pestañas
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            showTab(tabName);
        });
    });

    // Mostrar/ocultar pestañas
    function showTab(tabName) {
        // Ocultar todos los formularios
        document.querySelectorAll('.form').forEach(form => {
            form.classList.remove('active');
        });
        
        // Remover active de todos los botones
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Mostrar formulario seleccionado
        document.getElementById(tabName + 'Form').classList.add('active');
        
        // Activar botón seleccionado
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    }

    // Formulario de Login
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        if (!email || !password) {
            mostrarMensaje('Todos los campos son requeridos', true);
            return;
        }

        const resultado = dbManager.verificarLogin(email, password);
        
        if (resultado.success) {
            mostrarMensaje('¡Inicio de sesión exitoso!');
            // Guardar usuario en localStorage
            localStorage.setItem('usuario', JSON.stringify(resultado.usuario));
            
            // Cerrar modal
            closeModal();
            
            // Redirigir al curso después de un momento
            setTimeout(() => {
                window.location.href = 'curso.html';
            }, 1000);
        } else {
            mostrarMensaje(resultado.error, true);
        }
    });

    // Formulario de Registro
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const nombre = document.getElementById('regName').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;

        // Validaciones
        if (!nombre || !email || !password) {
            mostrarMensaje('Todos los campos son requeridos', true);
            return;
        }

        if (password !== confirmPassword) {
            mostrarMensaje('Las contraseñas no coinciden', true);
            return;
        }

        if (password.length < 6) {
            mostrarMensaje('La contraseña debe tener al menos 6 caracteres', true);
            return;
        }

        const resultado = dbManager.registrarUsuario(nombre, email, password);
        
        if (resultado.success) {
            mostrarMensaje(`¡Registro exitoso! Bienvenido/a ${nombre}`);
            // Cambiar a pestaña de login
            showTab('login');
            // Limpiar formulario
            registerForm.reset();
        } else {
            mostrarMensaje(resultado.error, true);
        }
    });

    // Mostrar mensajes
    function mostrarMensaje(mensaje, esError = false) {
        const container = document.getElementById('messageContainer');
        const mensajeDiv = document.createElement('div');
        
        mensajeDiv.textContent = mensaje;
        mensajeDiv.className = esError ? 'message error' : 'message success';
        mensajeDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${esError ? '#e74c3c' : '#2ecc71'};
            color: white;
            border-radius: 5px;
            z-index: 1001;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            animation: slideIn 0.3s ease;
        `;
        
        container.appendChild(mensajeDiv);
        
        setTimeout(() => {
            if (container.contains(mensajeDiv)) {
                container.removeChild(mensajeDiv);
            }
        }, 4000);
    }

    // Verificar si ya hay usuario logueado
    function verificarUsuarioLogueado() {
        const usuario = localStorage.getItem('usuario');
        if (usuario) {
            console.log('Usuario ya logueado:', JSON.parse(usuario));
            // Podrías mostrar un botón directo al curso
        }
    }
    
    verificarUsuarioLogueado();
});

// Funciones de debug (agregar al final de script.js)

// Ver usuarios registrados (para testing)
function verUsuarios() {
    const usuarios = dbManager.obtenerUsuarios();
    console.log('Usuarios en la base de datos:', usuarios);
    
    if (usuarios.length === 0) {
        mostrarMensaje('No hay usuarios registrados', true);
    } else {
        let mensaje = 'Usuarios registrados:\n';
        usuarios.forEach(usuario => {
            mensaje += `- ${usuario[1]} (${usuario[2]})\n`;
        });
        alert(mensaje);
    }
}

// Limpiar base de datos (solo para testing)
function limpiarBaseDatos() {
    if (confirm('¿Estás seguro de que quieres limpiar toda la base de datos?')) {
        dbManager.limpiarBaseDatos();
        mostrarMensaje('Base de datos limpiada');
    }
}

// Ver información de almacenamiento
function verAlmacenamiento() {
    const savedDb = localStorage.getItem('cursos_redes.db');
    if (savedDb) {
        const size = (savedDb.length * 2) / 1024; // Tamaño en KB
        console.log(`📊 Tamaño de BD: ${size.toFixed(2)} KB`);
        mostrarMensaje(`Base de datos: ${size.toFixed(2)} KB almacenados`);
    } else {
        mostrarMensaje('No hay base de datos guardada', true);
    }
}

// Agregar botones de debug al login.html (opcional)
function agregarBotonesDebug() {
    const footer = document.querySelector('.login-footer');
    if (footer) {
        const debugDiv = document.createElement('div');
        debugDiv.style.marginTop = '20px';
        debugDiv.style.padding = '10px';
        debugDiv.style.background = 'rgba(255,255,255,0.1)';
        debugDiv.style.borderRadius = '5px';
        debugDiv.innerHTML = `
            <small style="opacity:0.7;">Debug:</small><br>
            <button onclick="verUsuarios()" class="btn" style="padding:5px 10px; margin:2px; font-size:12px;">Ver Usuarios</button>
            <button onclick="verAlmacenamiento()" class="btn" style="padding:5px 10px; margin:2px; font-size:12px;">Ver BD</button>
            <button onclick="limpiarBaseDatos()" class="btn" style="padding:5px 10px; margin:2px; font-size:12px; background:#e74c3c;">Limpiar BD</button>
        `;
        footer.appendChild(debugDiv);
    }
}

// Llamar esta función en DOMContentLoaded
document.addEventListener('DOMContentLoaded', async function() {
    // ... tu código existente ...
    
    // Agregar botones de debug (opcional)
    agregarBotonesDebug();
});