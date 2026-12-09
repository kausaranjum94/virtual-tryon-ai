<?php

if (!defined('ABSPATH')) {
    exit;
}

class VTA_Mock_Provider {

    public function init() {
        add_action('rest_api_init', [$this, 'register_routes']);
    }

    public function register_routes() {
        register_rest_route('vta/v1', '/mock-tryon', [
            'methods' => WP_REST_Server::CREATABLE,
            'callback' => [$this, 'run_mock_tryon'],
            'permission_callback' => [$this, 'permissions_check'],
        ]);
    }

    public function permissions_check() {
        return current_user_can('manage_options');
    }

    public function run_mock_tryon(WP_REST_Request $request) {

        $person_id = absint($request->get_param('person_image_id'));
        $garment_id = absint($request->get_param('garment_image_id'));

        if (!$person_id || !$garment_id) {
            return new WP_Error(
                'missing_images',
                'Both image IDs are required.',
                ['status' => 400]
            );
        }

        foreach ([$person_id, $garment_id] as $image_id) {

            if (
                get_post_type($image_id) !== 'attachment' ||
                !wp_attachment_is_image($image_id)
            ) {
                return new WP_Error(
                    'invalid_image',
                    'One or both image IDs are invalid.',
                    ['status' => 400]
                );
            }
        }

        return rest_ensure_response([
            'success' => true,
            'provider' => 'mock',
            'request_id' => wp_generate_uuid4(),
            'status' => 'completed',
            'is_mock' => true,
            'person_image_id' => $person_id,
            'garment_image_id' => $garment_id,
            'person_image_url' => wp_get_attachment_url($person_id),
            'garment_image_url' => wp_get_attachment_url($garment_id),
            'result_url' => null,
            'message' => 'Mock try-on completed successfully.'
        ]);
    }
}