// database.js - Base de datos SQLite con almacenamiento físico
class DatabaseManager {
    constructor() {
        this.db = null;
        this.initialized = false;
        this.dbName = 'cursos_redes.db';
    }

    async init() {
        if (this.initialized) return;
        
        try {
            if (typeof initSqlJs === 'undefined') {
                throw new Error('SQL.js no está cargado');
            }

            const SQL = await initSqlJs({
                locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
            });
            
            // Intentar cargar base de datos existente desde localStorage
            let dbData = null;
            const savedDb = localStorage.getItem(this.dbName);
            
            if (savedDb) {
                try {
                    const arrayBuffer = this.base64ToArrayBuffer(savedDb);
                    dbData = new Uint8Array(arrayBuffer);
                    console.log('📂 Base de datos cargada desde localStorage');
                } catch (e) {
                    console.log('❌ Error cargando BD, se creará nueva');
                }
            }
            
            this.db = new SQL.Database(dbData);
            this.crearTablas();
            this.initialized = true;
            
            // Guardar automáticamente cada 5 segundos
            setInterval(() => this.guardarBaseDatos(), 5000);
            
            console.log('✅ Base de datos inicializada');
        } catch (error) {
            console.error('❌ Error inicializando base de datos:', error);
            throw error;
        }
    }

    // Convertir Base64 a ArrayBuffer
    base64ToArrayBuffer(base64) {
        const binaryString = atob(base64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes.buffer;
    }

    // Convertir ArrayBuffer a Base64
    arrayBufferToBase64(buffer) {
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    }

    // Guardar base de datos en localStorage
    guardarBaseDatos() {
        if (!this.db) return;
        
        try {
            const exported = this.db.export();
            const base64 = this.arrayBufferToBase64(exported);
            localStorage.setItem(this.dbName, base64);
            console.log('💾 Base de datos guardada');
        } catch (error) {
            console.error('Error guardando base de datos:', error);
        }
    }

    crearTablas() {
        // Tabla de usuarios
        this.db.run(`
            CREATE TABLE IF NOT EXISTS usuarios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre_completo TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Tabla de cursos
        this.db.run(`
            CREATE TABLE IF NOT EXISTS cursos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                titulo TEXT NOT NULL,
                descripcion TEXT,
                nivel TEXT
            )
        `);

        // Insertar cursos de ejemplo
        this.insertarCursosEjemplo();
        
        // Guardar después de crear tablas
        this.guardarBaseDatos();
    }

    insertarCursosEjemplo() {
        try {
            const result = this.db.exec("SELECT COUNT(*) as count FROM cursos");
            if (result[0].values[0][0] === 0) {
                const cursos = [
                    ['Fundamentos de Redes', 'Aprende conceptos básicos de redes', 'Principiante'],
                    ['Redes Avanzadas', 'Configuraciones profesionales de redes', 'Avanzado'],
                    ['Seguridad en Redes', 'Protege tus redes de amenazas', 'Intermedio']
                ];
                
                const stmt = this.db.prepare("INSERT INTO cursos (titulo, descripcion, nivel) VALUES (?, ?, ?)");
                cursos.forEach(curso => stmt.run(curso));
                stmt.free();
                
                console.log('📚 Cursos de ejemplo insertados');
                this.guardarBaseDatos();
            }
        } catch (error) {
            console.error('Error insertando cursos:', error);
        }
    }

    // Registrar usuario
    registrarUsuario(nombre, email, password) {
        try {
            // Verificar si email existe
            const result = this.db.exec("SELECT id FROM usuarios WHERE email = ?", [email]);
            if (result[0] && result[0].values.length > 0) {
                return { success: false, error: Config.MESSAGES.EMAIL_EXISTS };
            }
            
            // Insertar usuario
            const stmt = this.db.prepare("INSERT INTO usuarios (nombre_completo, email, password) VALUES (?, ?, ?)");
            stmt.run([nombre, email, password]);
            stmt.free();
            
            // Guardar cambios
            this.guardarBaseDatos();
            
            return { 
                success: true, 
                message: Config.MESSAGES.REGISTER_SUCCESS,
                usuario: { nombre, email }
            };
        } catch (error) {
            console.error('Error en registro:', error);
            return { success: false, error: Config.MESSAGES.REGISTER_ERROR };
        }
    }

    // Verificar login
    verificarLogin(email, password) {
        try {
            const result = this.db.exec(
                "SELECT id, nombre_completo, email FROM usuarios WHERE email = ? AND password = ?", 
                [email, password]
            );
            
            if (result[0] && result[0].values.length > 0) {
                const user = result[0].values[0];
                return {
                    success: true,
                    message: Config.MESSAGES.LOGIN_SUCCESS,
                    usuario: {
                        id: user[0],
                        nombre: user[1],
                        email: user[2]
                    }
                };
            } else {
                return { success: false, error: Config.MESSAGES.LOGIN_ERROR };
            }
        } catch (error) {
            console.error('Error en login:', error);
            return { success: false, error: Config.MESSAGES.LOGIN_ERROR };
        }
    }

    // Obtener todos los usuarios (para debug)
    obtenerUsuarios() {
        try {
            const result = this.db.exec("SELECT * FROM usuarios");
            if (result[0]) {
                console.log('👥 Usuarios registrados:', result[0].values);
                return result[0].values;
            }
            return [];
        } catch (error) {
            console.error('Error obteniendo usuarios:', error);
            return [];
        }
    }

    // Limpiar base de datos (solo para testing)
    limpiarBaseDatos() {
        try {
            this.db.run("DELETE FROM usuarios");
            this.guardarBaseDatos();
            console.log('🗑️ Base de datos limpiada');
        } catch (error) {
            console.error('Error limpiando base de datos:', error);
        }
    }
}

// Instancia global
let dbManager = new DatabaseManager();