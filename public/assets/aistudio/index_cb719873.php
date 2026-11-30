<?php
/**
 * PupilSense - Root Index Router
 */

require_once __DIR__ . '/config/config.php';

if (is_logged_in()) {
    header('Location: ' . BASE_URL . '/dashboard.php');
} else {
    header('Location: ' . BASE_URL . '/modules/auth/login.php');
}
exit;
