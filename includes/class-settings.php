
<?php

if (!defined('ABSPATH')) {
    exit;
}

class VTA_Settings {

    const OPTION_NAME = 'vta_settings';

    public function init() {
        add_action('rest_api_init', [$this, 'register_routes']);
    }

    public function get_defaults() {
        return [
            'enabled' => true,
            'woocommerce_enabled' => true,
            'allow_photo_upload' => true,
            'max_upload_size' => 5,
        ];
    }

    public function get_settings() {
        $saved = get_option(self::OPTION_NAME, []);

        return wp_parse_args(
            is_array($saved) ? $saved : [],
            $this->get_defaults()
        );
    }

    public function register_routes() {

        register_rest_route('vta/v1', '/settings', [
            [
                'methods' => WP_REST_Server::READABLE,
                'callback' => [$this, 'get_settings_response'],
                'permission_callback' => [$this, 'permissions_check'],
            ],
            [
                'methods' => WP_REST_Server::EDITABLE,
                'callback' => [$this, 'save_settings'],
                'permission_callback' => [$this, 'permissions_check'],
            ],
        ]);
    }

    public function permissions_check() {
        return current_user_can('manage_options');
    }

    public function get_settings_response() {
        return rest_ensure_response($this->get_settings());
    }

    public function save_settings(WP_REST_Request $request) {

        $data = $request->get_json_params();

        if (!is_array($data)) {
            return new WP_Error(
                'vta_invalid_data',
                'Invalid settings data.',
                ['status' => 400]
            );
        }

        $current = $this->get_settings();

        $updated = $current;

        $boolean_fields = [
            'enabled',
            'woocommerce_enabled',
            'allow_photo_upload',
        ];

        foreach ($boolean_fields as $field) {
            if (array_key_exists($field, $data)) {
                if (!is_bool($data[$field])) {
                    return new WP_Error(
                        'vta_invalid_setting',
                        'Invalid value for ' . $field,
                        ['status' => 400]
                    );
                }

                $updated[$field] = $data[$field];
            }
        }

        if (array_key_exists('max_upload_size', $data)) {
            $size = $data['max_upload_size'];

            if (!is_numeric($size) || (int) $size < 1 || (int) $size > 10) {
                return new WP_Error(
                    'vta_invalid_upload_size',
                    'Upload size must be between 1 and 10 MB.',
                    ['status' => 400]
                );
            }

            $updated['max_upload_size'] = (int) $size;
        }

        update_option(self::OPTION_NAME, $updated);

        return rest_ensure_response([
            'success' => true,
            'settings' => $updated,
        ]);
    }
}
