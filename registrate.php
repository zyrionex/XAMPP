<?php
session_start();
require_once 'config/database.php';

$errores = '';
$exito = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $usuario = trim($_POST['usuario'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';
    $password2 = $_POST['password2'] ?? '';
    
    $erroresArray = [];
    
    if (empty($usuario)) {
        $erroresArray[] = 'El nombre de usuario es obligatorio';
    } elseif (strlen($usuario) < 3) {
        $erroresArray[] = 'El usuario debe tener al menos 3 caracteres';
    } elseif (!preg_match('/^[a-zA-Z0-9_]+$/', $usuario)) {
        $erroresArray[] = 'El usuario solo puede contener letras, números y guiones bajos';
    }
    
    if (empty($email)) {
        $erroresArray[] = 'El correo electrónico es obligatorio';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $erroresArray[] = 'El correo electrónico no es válido';
    }
    
    if (empty($password)) {
        $erroresArray[] = 'La contraseña es obligatoria';
    } elseif (strlen($password) < 6) {
        $erroresArray[] = 'La contraseña debe tener al menos 6 caracteres';
    }
    
    if ($password !== $password2) {
        $erroresArray[] = 'Las contraseñas no coinciden';
    }
    
    if (empty($erroresArray)) {
        $conn = getConnection();
        $stmt = $conn->prepare("SELECT id FROM usuarios WHERE usuario = ? OR email = ?");
        $stmt->bind_param("ss", $usuario, $email);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows > 0) {
            $erroresArray[] = 'El usuario o correo electrónico ya está registrado';
        }
        $stmt->close();
    }
    
    if (empty($erroresArray)) {
        $conn = getConnection();
        $passwordHash = password_hash($password, PASSWORD_DEFAULT);
        
        $stmt = $conn->prepare("INSERT INTO usuarios (usuario, email, password) VALUES (?, ?, ?)");
        $stmt->bind_param("sss", $usuario, $email, $passwordHash);
        
        if ($stmt->execute()) {
            $exito = 'Registro exitoso. Redirigiendo al inicio de sesión...';
            header("refresh:2;url=login.php");
        } else {
            $erroresArray[] = 'Error al registrar el usuario. Por favor, intente nuevamente.';
        }
        
        $stmt->close();
        $conn->close();
    }
    
    if (!empty($erroresArray)) {
        $errores = '<li>' . implode('</li><li>', $erroresArray) . '</li>';
    }
}

require 'views/registrate.view.php';
?>