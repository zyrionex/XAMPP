<?php
require_once 'config/database.php';

$usuario = 'santiago';
$email = 'santiago@tangamandapio.com';
$password = '654321';

$conn = getConnection();

$stmt = $conn->prepare("SELECT id FROM usuarios WHERE usuario = ?");
$stmt->bind_param("s", $usuario);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    echo "El usuario 'santiago' ya existe en la base de datos.\n";
} else {
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $conn->prepare("INSERT INTO usuarios (usuario, email, password) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $usuario, $email, $passwordHash);
    
    if ($stmt->execute()) {
        echo "Usuario 'santiago' creado exitosamente.\n";
        echo "Usuario: santiago\n";
        echo "Contraseña: 654321\n";
    } else {
        echo "Error al crear el usuario: " . $stmt->error . "\n";
    }
}

$stmt->close();
$conn->close();
?>