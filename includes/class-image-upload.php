<?php

if (!defined('ABSPATH')) {
    exit;
}

class VTA_Image_Upload {

    public function init() {
        add_action('rest_api_init', [$this, 'register_routes']);
    }

    public function register_routes() {
        register_rest_route('vta/v1', '/upload-image', [
            'methods' => WP_REST_Server::CREATABLE,
            'callback' => [$this, 'upload_image'],
            'permission_callback' => [$this, 'permissions_check'],
        ]);
    }

    public function permissions_check() {
        return current_user_can('manage_options');
    }

    public function upload_image(WP_REST_Request $request) {

        $files = $request->get_file_params();

        if (empty($files['image'])) {
            return new WP_Error(
                'vta_missing_image',
                'Please select an image.',
                ['status' => 400]
            );
        }

        $file = $files['image'];

        $image_type = sanitize_key($request->get_param('image_type'));

        if (!in_array($image_type, ['person', 'garment'], true)) {
            return new WP_Error(
                'vta_invalid_image_type',
                'Image type must be person or garment.',
                ['status' => 400]
            );
        }

        if (!empty($file['error'])) {
            return new WP_Error(
                'vta_upload_error',
                'Image upload failed.',
                ['status' => 400]
            );
        }

        // Read the maximum upload size from plugin settings.
        $settings = get_option('vta_settings', []);
        $max_size = isset($settings['max_upload_size'])
            ? (int) $settings['max_upload_size']
            : 5;

        $max_size = max(1, min(10, $max_size));

        if ($file['size'] > $max_size * MB_IN_BYTES) {
            return new WP_Error(
                'vta_file_too_large',
                'Maximum image size is ' . $max_size . ' MB.',
                ['status' => 400]
            );
        }

        // Allow only JPEG, PNG and WebP images.
        $allowed_types = [
            'jpg|jpeg' => 'image/jpeg',
            'png'      => 'image/png',
            'webp'     => 'image/webp',
        ];

        $checked = wp_check_filetype_and_ext(
            $file['tmp_name'],
            $file['name'],
            $allowed_types
        );

        if (empty($checked['type'])) {
            return new WP_Error(
                'vta_invalid_file_type',
                'Only JPG, PNG and WebP images are allowed.',
                ['status' => 400]
            );
        }

        require_once ABSPATH . 'wp-admin/includes/file.php';
        require_once ABSPATH . 'wp-admin/includes/media.php';
        require_once ABSPATH . 'wp-admin/includes/image.php';

        // Save the uploaded image as a WordPress media attachment.
        $attachment_id = media_handle_sideload(
            $file,
            0,
            sanitize_text_field($image_type) . ' image'
        );

        if (is_wp_error($attachment_id)) {
            return $attachment_id;
        }

        return rest_ensure_response([
            'success'       => true,
            'attachment_id' => $attachment_id,
            'image_type'    => $image_type,
            'image_url'     => wp_get_attachment_url($attachment_id),
            'message'       => 'Image uploaded successfully.',
        ]);
    }
}