<?php
session_start();

if (!isset($_SESSION['usuario'])) {
    header('Location: login.php');
    exit;
}

$usuario = $_SESSION['usuario'];
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - Tangamandapio</title>
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
</head>
<body>
    <div class="dashboard-container">
        <div class="dashboard-card">
            <div class="dashboard-header">
                <h1>¡Bienvenido, <?php echo htmlspecialchars($usuario); ?>!</h1>
                <i class="fas fa-user-circle dashboard-icon"></i>
            </div>
            <div class="dashboard-content">
                <p>Has iniciado sesión exitosamente en Tangamandapio.</p>
                <div class="dashboard-info">
                    <div class="info-item">
                        <i class="fas fa-check-circle"></i>
                        <span>Cuenta activa</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-shield-alt"></i>
                        <span>Sesión segura</span>
                    </div>
                </div>
            </div>
            <div class="dashboard-actions">
                <a href="reserva/index.php" class="btn-primary">
                    <i class="fas fa-calendar-check"></i>
                    Ir a Reservas
                </a>
                <a href="logout.php" class="btn-logout">
                    <i class="fas fa-sign-out-alt"></i>
                    Cerrar Sesión
                </a>
            </div>
        </div>
    </div>
</body>
</html>