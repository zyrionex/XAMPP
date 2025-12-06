<?php
session_start();

if (!isset($_SESSION['usuario'])) {
    header('Location: ../login.php');
    exit;
}

$usuario = $_SESSION['usuario'];
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reserva de Mesas - Tangamandapio</title>
    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
</head>
<body>
    <div class="user-header">
        <div class="user-info">
            <i class="fas fa-user-circle"></i>
            <span>Bienvenido, <?php echo htmlspecialchars($usuario); ?></span>
        </div>
        <div class="user-actions" style="display: flex; align-items: center; gap: 10px;">
            <a href="../gestor de tarea/index.html" class="logout-btn">
                <i class="fas fa-tasks"></i>
                Gestor de Tareas
            </a>
            <a href="../logout.php" class="logout-btn">
                <i class="fas fa-sign-out-alt"></i>
                Cerrar Sesión
            </a>
        </div>
    </div>
    
    <div class="container">
        <h1>reserva de mesas en el restaurante</h1>

        <h2>mesas disponibles</h2>
        <div id="availableTables" class="table-list"></div>

        <h2>mesas ocupadas</h2>
        <div id="occupiedTables" class="table-list"></div>

        <h2>para realizar reservas</h2>
        <label for="customer">Nombre del Cliente:</label>
        <input type="text" id="customer" placeholder="nombre del cliente" required>
        <label for="tableNumber">Número de Mesa:</label>
        <input type="number" id="tableNumber" placeholder="numero de mesas" min="1">
        <label for="reservationDatetime">Fecha y Hora (opcional para ahora):</label>
        <input type="datetime-local" id="reservationDatetime">
        <button id="reserveButton">reservar mesa</button>

        <h2>emitir recorte de reservas</h2>
        <button id="reportButton">Generar reporte</button>
        <button id="clearReportButton">Borrar Reporte</button>
        <div id="reportOutput" class="report-container"></div>
    </div>
    
</body>
<script src="main.js"></script>
</html>