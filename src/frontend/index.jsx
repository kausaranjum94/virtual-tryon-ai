
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import './frontend.css';

function TryOnApp() {

    const [isOpen, setIsOpen] = useState(false);
    const [personImage, setPersonImage] = useState(null);
    const [personPreview, setPersonPreview] = useState('');

    const [uploading, setUploading] = useState(false);
    const [attachmentId, setAttachmentId] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const productImage = window.vtaFrontend?.productImage || '';

    useEffect(() => {

        const button = document.querySelector('.vta-tryon-button');

        if (!button) return;

        const handleClick = () => {
            setIsOpen(true);
        };

        button.addEventListener('click', handleClick);

        return () => {
            button.removeEventListener('click', handleClick);
        };

    }, []);

    useEffect(() => {

        if (!personImage) {
            setPersonPreview('');
            return;
        }

        const previewUrl = URL.createObjectURL(personImage);
        setPersonPreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);

    }, [personImage]);

    const handleImageChange = (event) => {

        const file = event.target.files?.[0];

        setError('');
        setSuccess('');
        setAttachmentId(null);

        if (!file) return;

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
        ];

        if (!allowedTypes.includes(file.type)) {
            setError('Please select a JPG, PNG or WebP image.');
            return;
        }

        setPersonImage(file);
    };

    const handleUpload = async () => {

        if (!personImage) {
            setError('Please select your photo first.');
            return;
        }

        setUploading(true);
        setError('');
        setSuccess('');

        try {

            const formData = new FormData();
            formData.append('image', personImage);

            const response = await fetch(
                window.vtaFrontend.apiUrl + 'customer-upload',
                {
                    method: 'POST',
                    headers: {
                        'X-WP-Nonce': window.vtaFrontend.nonce,
                    },
                    credentials: 'same-origin',
                    body: formData,
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Image upload failed.'
                );
            }

            setAttachmentId(data.attachment_id);
            setSuccess(data.message);

        } catch (err) {

            setError(err.message);

        } finally {

            setUploading(false);

        }
    };

    if (!isOpen) {
        return null;
    }

    return (
        <div className="vta-modal-overlay">

            <div className="vta-modal">

                <button
                    className="vta-close-button"
                    onClick={() => setIsOpen(false)}
                    aria-label="Close modal"
                >
                    ×
                </button>

                <h2>Virtual Try-On</h2>

                <p className="vta-description">
                    Upload your photo and see how this product looks on you.
                </p>

                <div className="vta-image-grid">

                    <div className="vta-image-box">

                        <h3>Your Photo</h3>

                        {personPreview ? (
                            <img
                                src={personPreview}
                                alt="Your uploaded photo"
                                className="vta-preview-image"
                            />
                        ) : (
                            <div className="vta-upload-placeholder">
                                <span>+</span>
                                <p>Upload your photo</p>
                            </div>
                        )}

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                        />

                        {attachmentId && (
                            <p>Attachment ID: {attachmentId}</p>
                        )}

                    </div>

                    <div className="vta-image-box">

                        <h3>Product Image</h3>

                        {productImage ? (
                            <img
                                src={productImage}
                                alt="Selected WooCommerce product"
                                className="vta-preview-image"
                            />
                        ) : (
                            <div className="vta-upload-placeholder">
                                <p>Product image not available</p>
                            </div>
                        )}

                        <p className="vta-product-note">
                            Automatically selected
                        </p>

                    </div>

                </div>

                {error && (
                    <p className="vta-error">{error}</p>
                )}

                {success && (
                    <p className="vta-success">{success}</p>
                )}

                <button
                    className="vta-start-button"
                    onClick={handleUpload}
                    disabled={!personImage || uploading}
                >
                    {uploading ? 'Uploading...' : 'Upload Your Photo'}
                </button>

            </div>

        </div>
    );
}

const rootElement = document.getElementById('vta-frontend-root');

if (rootElement) {
    createRoot(rootElement).render(<TryOnApp />);
}
