<?php

if (!defined('ABSPATH')) {
    exit;
}

class VTA_WooCommerce {

    public function init() {

        // Wait until all plugins have loaded.
        add_action('plugins_loaded', [$this, 'register_hooks']);
    }

    public function register_hooks() {

        // Check whether WooCommerce is active.
        if (!class_exists('WooCommerce')) {
            return;
        }

        // Add button on WooCommerce product pages.
        add_action(
            'woocommerce_after_add_to_cart_form',
            [$this, 'render_tryon_button']
        );

        // Load frontend React application.
        add_action(
            'wp_enqueue_scripts',
            [$this, 'enqueue_frontend_assets']
        );
    }

    public function enqueue_frontend_assets() {

        if (!is_product()) {
            return;
        }

        $settings = wp_parse_args(
            get_option('vta_settings', []),
            ['woocommerce_enabled' => true]
        );

        if (!$settings['woocommerce_enabled']) {
            return;
        }

        wp_enqueue_style(
            'vta-frontend',
            VTA_URL . 'build/frontend.css',
            [],
            VTA_VERSION
        );

        wp_enqueue_script(
            'vta-frontend',
            VTA_URL . 'build/frontend.js',
            [],
            VTA_VERSION,
            true
        );

        // Pass WordPress data to React.
        wp_localize_script(
            'vta-frontend',
            'vtaFrontend',
            [
                'productImage' => get_the_post_thumbnail_url(
                    get_the_ID(),
                    'full'
                ),
                'apiUrl' => rest_url('vta/v1/'),
                'nonce' => wp_create_nonce('wp_rest'),
            ]
        );
    }

    public function render_tryon_button() {

        $settings = wp_parse_args(
            get_option('vta_settings', []),
            ['woocommerce_enabled' => true]
        );

        if (!$settings['woocommerce_enabled']) {
            return;
        }

        global $product;

        if (!$product) {
            return;
        }

        $product_image_id = $product->get_image_id();

        $product_image_url = $product_image_id
            ? wp_get_attachment_image_url($product_image_id, 'full')
            : '';

        ?>
        <div class="vta-product-tryon">
            <button
                type="button"
                class="vta-tryon-button"
                data-product-id="<?php echo esc_attr($product->get_id()); ?>"
                data-product-image="<?php echo esc_url($product_image_url); ?>"
            >
                Try It On
            </button>
        </div>

        <!-- React mounting container -->
        <div id="vta-frontend-root"></div>
        <?php

        
    }
}
