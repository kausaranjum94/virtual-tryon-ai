
<?php
/**
 * Plugin Name: Virtual Try-On AI
 * Description: AI-powered virtual try-on for WooCommerce.
 * Version: 1.0.0
 * Author: Your Name
 * Text Domain: virtual-tryon-ai
 */

if (!defined('ABSPATH')) {
    exit;
}

define('VTA_VERSION', '1.0.0');
define('VTA_PATH', plugin_dir_path(__FILE__));
define('VTA_URL', plugin_dir_url(__FILE__));

require_once VTA_PATH . 'includes/class-plugin.php';

VTA_Plugin::instance()->init();