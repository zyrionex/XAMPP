# Tangamandapio - Sistema de Registro e Inicio de Sesión

Sistema elegante de autenticación con diseño moderno en tonos morado y blanco.

## 🚀 Características

- ✨ Diseño moderno y elegante con animaciones suaves
- 🔐 Sistema de registro seguro con validación de datos
- 🔑 Inicio de sesión funcional
- 💾 Base de datos MySQL
- 🎨 Tema morado y blanco profesional
- 📱 Diseño responsive
- 🔒 Contraseñas encriptadas con bcrypt
- ✅ Validación de formularios en servidor
- 🎯 Mensajes de error y éxito elegantes

## 📋 Requisitos

- XAMPP (Apache + MySQL + PHP 7.4+)
- Navegador web moderno

## 🛠️ Instalación

1. **Copiar archivos**
   - Coloca todos los archivos en `c:\xampp\htdocs\tangamandapio`

2. **Iniciar XAMPP**
   - Abre el Panel de Control de XAMPP
   - Inicia Apache
   - Inicia MySQL

3. **Configurar Base de Datos**
   - La base de datos se crea automáticamente al acceder por primera vez
   - Nombre de la BD: `tangamandapio_db`
   - Usuario: `root`
   - Contraseña: (vacía por defecto)

4. **Acceder a la aplicación**
   - Abre tu navegador
   - Visita: `http://localhost/tangamandapio/registrate.php`

## 📁 Estructura del Proyecto

```
tangamandapio/
├── config/
│   └── database.php          # Configuración de base de datos
├── css/
│   └── style.css            # Estilos elegantes morado/blanco
├── views/
│   ├── login.view.php       # Vista de inicio de sesión
│   └── registrate.view.php  # Vista de registro
├── registrate.php           # Controlador de registro
├── login.php                # Controlador de inicio de sesión
├── dashboard.php            # Panel de usuario
├── logout.php               # Cerrar sesión
└── README.md                # Este archivo
```

## 🎨 Características de Diseño

- **Colores**: Gradientes morados (#8b5cf6, #6d28d9) sobre fondo blanco
- **Animaciones**: Círculos flotantes en el fondo, transiciones suaves
- **Tipografía**: Fuente Poppins moderna y legible
- **Iconos**: Font Awesome 6.5.1
- **Efectos**: Sombras elegantes, hover effects, animaciones de entrada

## 🔒 Seguridad

- Contraseñas hasheadas con `password_hash()`
- Protección contra SQL injection con prepared statements
- Validación de datos en servidor
- Sesiones PHP seguras
- Sanitización de entradas con `htmlspecialchars()`

## 📝 Validaciones

### Registro:
- Usuario: mínimo 3 caracteres, solo alfanuméricos y guiones bajos
- Email: formato válido
- Contraseña: mínimo 6 caracteres
- Confirmación de contraseña debe coincidir
- Usuario y email únicos en la base de datos

### Login:
- Usuario o email requerido
- Contraseña requerida
- Verificación de credenciales

## 🌐 Páginas Disponibles

1. **Registro** (`registrate.php`)
   - Formulario de creación de cuenta
   - Validación completa
   - Redirección automática al login tras registro exitoso

2. **Login** (`login.php`)
   - Inicio de sesión con usuario/email
   - Redirección al dashboard

3. **Dashboard** (`dashboard.php`)
   - Página protegida (requiere sesión activa)
   - Muestra nombre de usuario
   - Opción de cerrar sesión

4. **Logout** (`logout.php`)
   - Cierra la sesión
   - Redirecciona al login

## 🎯 Uso

1. **Registrarse**:
   - Ve a `http://localhost/tangamandapio/registrate.php`
   - Completa el formulario
   - Haz clic en "Registrarse"

2. **Iniciar Sesión**:
   - Ve a `http://localhost/tangamandapio/login.php`
   - Ingresa tus credenciales
   - Accede al dashboard

3. **Cerrar Sesión**:
   - Desde el dashboard, haz clic en "Cerrar Sesión"

## 🔧 Personalización

### Cambiar colores:
Edita las variables CSS en `css/style.css`:
```css
:root {
    --primary-purple: #8b5cf6;
    --dark-purple: #6d28d9;
    /* ... más colores */
}
```

### Cambiar configuración de BD:
Edita `config/database.php`:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'tangamandapio_db');
```

## 📱 Responsive

El diseño se adapta a:
- Desktop (> 640px)
- Tablet (480px - 640px)
- Mobile (< 480px)

## 🐛 Solución de Problemas

**Error de conexión a BD:**
- Verifica que MySQL esté corriendo en XAMPP
- Revisa las credenciales en `config/database.php`

**Página en blanco:**
- Activa display_errors en php.ini
- Revisa los logs de Apache

**Estilos no cargan:**
- Verifica la ruta de `css/style.css`
- Limpia caché del navegador

## 📄 Licencia

Este proyecto es de código abierto y está disponible para uso personal y comercial.

## 👨‍💻 Autor

Desarrollado con ❤️ para Tangamandapio