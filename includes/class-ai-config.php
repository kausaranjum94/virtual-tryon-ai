
<?php

if (!defined('ABSPATH')) {
    exit;
}

class VTA_AI_Config {

    const OPTION_NAME = 'vta_ai_config';

    public function init() {
        add_action('rest_api_init', [$this, 'register_routes']);
    }

    public function get_config() {
        $saved = get_option(self::OPTION_NAME, []);

        return wp_parse_args(
            is_array($saved) ? $saved : [],
            [
                'provider' => '',
                'api_key' => '',
                'endpoint' => '',
                'model' => '',
            ]
        );
    }

    public function register_routes() {
        register_rest_route('vta/v1', '/ai-config', [
            [
                'methods' => WP_REST_Server::READABLE,
                'callback' => [$this, 'get_config_response'],
                'permission_callback' => [$this, 'permissions_check'],
            ],
            [
                'methods' => WP_REST_Server::CREATABLE,
                'callback' => [$this, 'save_config'],
                'permission_callback' => [$this, 'permissions_check'],
            ],
        ]);
    }

    public function permissions_check() {
        return current_user_can('manage_options');
    }

    public function get_config_response() {
        $config = $this->get_config();

        return rest_ensure_response([
            'provider' => $config['provider'],
            'endpoint' => $config['endpoint'],
            'model' => $config['model'],
            'has_api_key' => !empty($config['api_key']),
        ]);
    }

    public function save_config(WP_REST_Request $request) {
        $data = $request->get_json_params();

        if (!is_array($data)) {
            return new WP_Error(
                'vta_invalid_data',
                'Invalid configuration data.',
                ['status' => 400]
            );
        }

        $allowed_providers = ['fashn', 'replicate', 'custom'];

        $provider = isset($data['provider'])
            ? sanitize_key($data['provider'])
            : '';

        if (!in_array($provider, $allowed_providers, true)) {
            return new WP_Error(
                'vta_invalid_provider',
                'Please select a valid AI provider.',
                ['status' => 400]
            );
        }

        $current = $this->get_config();

        $api_key = isset($data['api_key'])
            ? sanitize_text_field($data['api_key'])
            : $current['api_key'];

        $endpoint = isset($data['endpoint'])
            ? esc_url_raw(trim($data['endpoint']))
            : $current['endpoint'];

        $model = isset($data['model'])
            ? sanitize_text_field($data['model'])
            : $current['model'];

        if ($api_key === '') {
            return new WP_Error(
                'vta_missing_api_key',
                'Please enter an API key.',
                ['status' => 400]
            );
        }

        if ($endpoint && !wp_http_validate_url($endpoint)) {
            return new WP_Error(
                'vta_invalid_endpoint',
                'Please enter a valid API endpoint.',
                ['status' => 400]
            );
        }

        update_option(self::OPTION_NAME, [
            'provider' => $provider,
            'api_key' => $api_key,
            'endpoint' => $endpoint,
            'model' => $model,
        ]);

        return rest_ensure_response([
            'success' => true,
            'message' => 'AI configuration saved.',
        ]);
    }
}
