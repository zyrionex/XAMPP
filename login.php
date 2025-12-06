<?php
session_start();
require_once 'config/database.php';

$errores = '';


if (isset($_SESSION['usuario'])) {
    header('Location: reserva/index.php');
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $usuario = trim($_POST['usuario'] ?? '');
    $password = $_POST['password'] ?? '';
    
    $erroresArray = [];
    
    if (empty($usuario)) {
        $erroresArray[] = 'El nombre de usuario es obligatorio';
    }
    
    if (empty($password)) {
        $erroresArray[] = 'La contraseña es obligatoria';
    }
    
    if (empty($erroresArray)) {
        $conn = getConnection();
        $stmt = $conn->prepare("SELECT id, usuario, password FROM usuarios WHERE usuario = ? OR email = ?");
        $stmt->bind_param("ss", $usuario, $usuario);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 1) {
            $user = $result->fetch_assoc();
            
            if (password_verify($password, $user['password'])) {
                $_SESSION['usuario_id'] = $user['id'];
                $_SESSION['usuario'] = $user['usuario'];
                header('Location: reserva/index.php');
                exit;
            } else {
                $erroresArray[] = 'Usuario o contraseña incorrectos';
            }
        } else {
            $erroresArray[] = 'Usuario o contraseña incorrectos';
        }
        
        $stmt->close();
        $conn->close();
    }
    
    if (!empty($erroresArray)) {
        $errores = '<li>' . implode('</li><li>', $erroresArray) . '</li>';
    }
}

require 'views/login.view.php';
?>