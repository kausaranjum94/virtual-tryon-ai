
<?php

if (!defined('ABSPATH')) {
    exit;
}

class VTA_Customer_Upload {

    public function init() {
        add_action('rest_api_init', [$this, 'register_routes']);
    }

    public function register_routes() {

        register_rest_route('vta/v1', '/customer-upload', [
            'methods'  => 'POST',
            'callback' => [$this, 'upload_image'],
            'permission_callback' => [$this, 'check_permission'],
        ]);
    }

    public function check_permission($request) {

        $nonce = $request->get_header('X-WP-Nonce');

        if (!$nonce || !wp_verify_nonce($nonce, 'wp_rest')) {
            return new WP_Error(
                'vta_invalid_nonce',
                'Invalid security token. Please refresh the page.',
                ['status' => 403]
            );
        }

        return true;
    }

    public function upload_image($request) {

        // Basic rate limit: 5 uploads per IP per hour.
        $ip = isset($_SERVER['REMOTE_ADDR'])
            ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR']))
            : 'unknown';

        $rate_key = 'vta_upload_' . md5($ip);
        $upload_count = (int) get_transient($rate_key);

        if ($upload_count >= 5) {
            return new WP_Error(
                'vta_upload_limit',
                'Upload limit reached. Please try again later.',
                ['status' => 429]
            );
        }

        $files = $request->get_file_params();

        if (empty($files['image'])) {
            return new WP_Error(
                'vta_missing_image',
                'Please select an image.',
                ['status' => 400]
            );
        }

        $file = $files['image'];

        if (!empty($file['error'])) {
            return new WP_Error(
                'vta_upload_error',
                'The image could not be uploaded.',
                ['status' => 400]
            );
        }

        // Get configured upload size.
        $settings = wp_parse_args(
            get_option('vta_settings', []),
            ['max_upload_size' => 5]
        );

        $max_size = absint($settings['max_upload_size']) * 1024 * 1024;

        if (empty($file['size']) || $file['size'] > $max_size) {
            return new WP_Error(
                'vta_file_too_large',
                'Image exceeds the allowed upload size.',
                ['status' => 400]
            );
        }

        // Validate actual file type.
        $allowed_mimes = [
            'jpg|jpeg|jpe' => 'image/jpeg',
            'png'          => 'image/png',
            'webp'         => 'image/webp',
        ];

        $file_type = wp_check_filetype_and_ext(
            $file['tmp_name'],
            $file['name'],
            $allowed_mimes
        );

        if (empty($file_type['type'])) {
            return new WP_Error(
                'vta_invalid_file',
                'Only JPG, PNG and WebP images are allowed.',
                ['status' => 400]
            );
        }

        // Load WordPress media functions.
        require_once ABSPATH . 'wp-admin/includes/file.php';
        require_once ABSPATH . 'wp-admin/includes/media.php';
        require_once ABSPATH . 'wp-admin/includes/image.php';

        // Make the REST upload available to WordPress media handler.
        $_FILES['vta_person_image'] = $file;

        $attachment_id = media_handle_upload(
            'vta_person_image',
            0
        );

        unset($_FILES['vta_person_image']);

        if (is_wp_error($attachment_id)) {
            return $attachment_id;
        }

        // Mark this attachment as a customer try-on photo.
        update_post_meta(
            $attachment_id,
            '_vta_customer_upload',
            1
        );

        // Increase rate limit only after a successful upload.
        set_transient(
            $rate_key,
            $upload_count + 1,
            HOUR_IN_SECONDS
        );

        return rest_ensure_response([
            'success'       => true,
            'attachment_id' => $attachment_id,
            'image_url'     => wp_get_attachment_url($attachment_id),
            'message'       => 'Customer image uploaded successfully.',
        ]);
    }
}
