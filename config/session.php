<?php
// Session Configuration
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Check if user is logged in
function isLoggedIn()
{
    return isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
}

// Require login
function requireLogin()
{
    if (!isLoggedIn()) {
        header('Location: /admin/login.php');
        exit();
    }
}

// Login user
function loginUser($username)
{
    $_SESSION['admin_logged_in'] = true;
    $_SESSION['admin_username'] = $username;
}

// Logout user
function logoutUser()
{
    $_SESSION['admin_logged_in'] = false;
    unset($_SESSION['admin_username']);
    session_destroy();
}
