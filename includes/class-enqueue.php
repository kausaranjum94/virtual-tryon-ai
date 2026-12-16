<?php

if (!defined('ABSPATH')) {
    exit;
}

class VTA_Enqueue {

    public function init() {

        add_action(
            'admin_enqueue_scripts',
            [$this, 'enqueue_admin_assets']
        );

        add_filter(
            'script_loader_tag',
            [$this, 'add_module_type'],
            10,
            3
        );
    }

    public function enqueue_admin_assets($hook) {

        // Load assets only on our plugin admin page.
        if ($hook !== 'toplevel_page_virtual-tryon-ai') {
            return;
        }

        $js_file = VTA_PATH . 'build/admin.js';
        $css_file = VTA_PATH . 'build/admin.css';

        // Load React JavaScript.
        if (file_exists($js_file)) {

            wp_enqueue_script(
                'vta-admin',
                VTA_URL . 'build/admin.js',
                [],
                filemtime($js_file),
                true
            );

            wp_localize_script(
                'vta-admin',
                'vtaConfig',
                [
                    'apiUrl' => esc_url_raw(rest_url('vta/v1/')),
                    'nonce' => wp_create_nonce('wp_rest'),
                ]
            );

        }

        // Load React CSS.
        if (file_exists($css_file)) {

            wp_enqueue_style(
                'vta-admin',
                VTA_URL . 'build/admin.css',
                [],
                filemtime($css_file)
            );

        }
    }

    public function add_module_type($tag, $handle, $src) {

        if (!in_array($handle, ['vta-admin', 'vta-frontend'], true)) {
            return $tag;
        }

        return str_replace(
            '<script ',
            '<script type="module" ',
            $tag
        );
    }
}