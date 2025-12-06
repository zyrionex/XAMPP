<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Registro - Tangamandapio</title>
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
</head>
<body>
    <div class="background-animation">
        <div class="circle circle-1"></div>
        <div class="circle circle-2"></div>
        <div class="circle circle-3"></div>
    </div>
    
    <div class="contenedor">
        <div class="form-card">
            <div class="form-header">
                <div class="logo-container">
                    <i class="fas fa-user-plus logo-icon"></i>
                </div>
                <h1>Crear Cuenta</h1>
                <p class="subtitle">Únete a nuestra comunidad</p>
            </div>
            
            <?php if (!empty($exito)): ?>
                <div class="mensaje-exito">
                    <i class="fas fa-check-circle"></i>
                    <p><?php echo $exito; ?></p>
                </div>
            <?php endif; ?>
            
            <?php if (!empty($errores)): ?>
                <div class="error">
                    <i class="fas fa-exclamation-circle"></i>
                    <ul>
                        <?php echo $errores; ?>
                    </ul>
                </div>
            <?php endif; ?>
            
            <form action="<?php echo htmlspecialchars($_SERVER['PHP_SELF']); ?>" method="POST" class="formulario">
                <div class="form-group">
                    <div class="input-wrapper">
                        <i class="fas fa-user input-icon"></i>
                        <input type="text" name="usuario" class="form-input" placeholder="Nombre de usuario" 
                               value="<?php echo htmlspecialchars($_POST['usuario'] ?? ''); ?>" required>
                    </div>
                </div>
                
                <div class="form-group">
                    <div class="input-wrapper">
                        <i class="fas fa-envelope input-icon"></i>
                        <input type="email" name="email" class="form-input" placeholder="Correo electrónico" 
                               value="<?php echo htmlspecialchars($_POST['email'] ?? ''); ?>" required>
                    </div>
                </div>
                
                <div class="form-group">
                    <div class="input-wrapper">
                        <i class="fas fa-lock input-icon"></i>
                        <input type="password" name="password" class="form-input" placeholder="Contraseña" required>
                    </div>
                </div>
                
                <div class="form-group">
                    <div class="input-wrapper">
                        <i class="fas fa-lock input-icon"></i>
                        <input type="password" name="password2" class="form-input" placeholder="Confirmar contraseña" required>
                    </div>
                </div>
                
                <button type="submit" class="btn-submit">
                    <span>Registrarse</span>
                    <i class="fas fa-arrow-right"></i>
                </button>
            </form>
            
            <div class="form-footer">
                <p class="texto-registrate">
                    ¿Ya tienes una cuenta?
                    <a href="login.php">Inicia Sesión</a>
                </p>
            </div>
        </div>
    </div>
</body>
</html>