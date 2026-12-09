import { useState } from 'react';

function TryOnStudio() {
    const [person, setPerson] = useState(null);
    const [garment, setGarment] = useState(null);

    const [personPreview, setPersonPreview] = useState('');
    const [garmentPreview, setGarmentPreview] = useState('');

    const [personId, setPersonId] = useState(null);
    const [garmentId, setGarmentId] = useState(null);

    const [uploading, setUploading] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [tryOnLoading, setTryOnLoading] = useState(false);
    const [tryOnResult, setTryOnResult] = useState(null);

    const handleSelect = (file, type) => {
        if (!file) return;

        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            setError('Please select a JPG, PNG or WebP image.');
            return;
        }

        setError('');
        setSuccess('');

        const preview = URL.createObjectURL(file);

        if (type === 'person') {
            setPerson(file);
            setPersonPreview(preview);
            setPersonId(null);
        } else {
            setGarment(file);
            setGarmentPreview(preview);
            setGarmentId(null);
        }
    };

    const uploadImage = async (file, type) => {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('image_type', type);

        const response = await fetch(
            window.vtaConfig.apiUrl + 'upload-image',
            {
                method: 'POST',
                headers: {
                    'X-WP-Nonce': window.vtaConfig.nonce,
                },
                credentials: 'same-origin',
                body: formData,
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Image upload failed.');
        }

        return data;
    };

    const handleUpload = async () => {
        setError('');
        setSuccess('');

        try {
            if (!person || !garment) {
                throw new Error('Please select both images first.');
            }

            setUploading('person');

            const personResult = await uploadImage(person, 'person');
            setPersonId(personResult.attachment_id);

            setUploading('garment');

            const garmentResult = await uploadImage(garment, 'garment');
            setGarmentId(garmentResult.attachment_id);

            setSuccess('Both images uploaded successfully!');
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading('');
        }
    };

    const handleTryOn = async () => {
        setError('');
        setTryOnResult(null);
        setTryOnLoading(true);

        try {
            if (!personId || !garmentId) {
                throw new Error('Please upload both images first.');
            }

            const response = await fetch(
                window.vtaConfig.apiUrl + 'mock-tryon',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-WP-Nonce': window.vtaConfig.nonce,
                    },
                    credentials: 'same-origin',
                    body: JSON.stringify({
                        person_image_id: personId,
                        garment_image_id: garmentId,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Try-on failed.');
            }

            setTryOnResult(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setTryOnLoading(false);
        }
    };

    return (
        <div className="vta-settings">
            <div className="vta-page-heading">
                <h2>Virtual Try-On Studio</h2>
                <p>Select a person image and a garment image to begin.</p>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '24px',
            }}>
                <div className="vta-settings-card">
                    <h3>Person Image</h3>

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => handleSelect(e.target.files[0], 'person')}
                    />

                    {personPreview && (
                        <img
                            src={personPreview}
                            alt="Person preview"
                            style={{ width: '100%', maxHeight: '300px', objectFit: 'contain', marginTop: '15px' }}
                        />
                    )}

                    {personId && <p>Uploaded attachment ID: {personId}</p>}
                </div>

                <div className="vta-settings-card">
                    <h3>Garment Image</h3>

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => handleSelect(e.target.files[0], 'garment')}
                    />

                    {garmentPreview && (
                        <img
                            src={garmentPreview}
                            alt="Garment preview"
                            style={{ width: '100%', maxHeight: '300px', objectFit: 'contain', marginTop: '15px' }}
                        />
                    )}

                    {garmentId && <p>Uploaded attachment ID: {garmentId}</p>}
                </div>
            </div>

            {error && <p style={{ color: 'red' }}>{error}</p>}
            {success && <p style={{ color: 'green' }}>{success}</p>}

            <button
                type="button"
                className="vta-save-button"
                onClick={handleUpload}
                disabled={!person || !garment || !!uploading}
                style={{ marginTop: '20px' }}
            >
                {uploading
                    ? `Uploading ${uploading} image...`
                    : 'Upload Both Images'}
            </button>

            <button
                type="button"
                className="vta-save-button"
                onClick={handleTryOn}
                disabled={!personId || !garmentId || tryOnLoading}
                style={{ marginTop: '15px' }}
            >
                {tryOnLoading ? 'Processing...' : 'Start Virtual Try-On'}
            </button>

            {tryOnResult && (
                <div className="vta-settings-card" style={{ marginTop: '20px' }}>
                    <h3>Try-On Processing Result</h3>

                    <p>Status: {tryOnResult.status}</p>
                    <p>Provider: {tryOnResult.provider}</p>
                    <p>Request ID: {tryOnResult.request_id}</p>

                    <p style={{ color: 'green' }}>
                        {tryOnResult.message}
                    </p>

                    <p>
                        Demo simulation completed. No AI-generated image
                        has been created.
                    </p>
                </div>
            )}
        </div>
    );
}

export default TryOnStudio;