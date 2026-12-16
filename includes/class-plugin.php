
<?php

if (!defined('ABSPATH')) {
    exit;
}

class VTA_Plugin {

    private static $instance = null;

    public static function instance() {

        if (self::$instance === null) {
            self::$instance = new self();
        }

        return self::$instance;
    }

    public function init() {

        require_once VTA_PATH . 'includes/class-enqueue.php';
        require_once VTA_PATH . 'includes/class-settings.php';
        require_once VTA_PATH . 'includes/class-ai-config.php';
        require_once VTA_PATH . 'includes/class-mock-provider.php';
        require_once VTA_PATH . 'includes/class-image-upload.php';
        require_once VTA_PATH . 'includes/class-woocommerce.php';
        require_once VTA_PATH . 'includes/class-customer-upload.php';


        $enqueue = new VTA_Enqueue();
        $enqueue->init();

        $settings = new VTA_Settings();
        $settings->init();

        $ai_config = new VTA_AI_Config();
        $ai_config->init();

        $mock_provider = new VTA_Mock_Provider();
        $mock_provider->init();

        $image_upload = new VTA_Image_Upload();
        $image_upload->init();

        $woocommerce = new VTA_WooCommerce();
        $woocommerce->init();

        $customer_upload = new VTA_Customer_Upload();
        $customer_upload->init();

        add_action(
            'admin_menu',
            [$this, 'register_admin_menu']
        );

    }

    public function register_admin_menu() {

        add_menu_page(
            'Virtual Try-On AI',
            'Virtual Try-On AI',
            'manage_options',
            'virtual-tryon-ai',
            [$this, 'render_admin_page'],
            'dashicons-format-image',
            56
        );

    }

    public function render_admin_page() {

        echo '<div id="vta-admin-root"></div>';

    }
}
