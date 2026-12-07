const cloudName = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;
const uploadPreset = process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET;
const PHOTO_FOLDER = 'player-photos';

export function isCloudinaryConfigured() {
  return Boolean(cloudName && uploadPreset);
}

export function cloudinaryImageUrl(publicId, variant = 'thumb') {
  if (!publicId) return '';
  if (/^https?:\/\//i.test(publicId)) return publicId;
  if (!cloudName) return '';

  const transforms = {
    thumb: 'c_fill,g_face,w_96,h_96,q_auto,f_auto',
    pdf: 'c_fill,g_face,w_128,h_128,q_auto,f_png',
    full: 'c_limit,w_1400,q_auto,f_auto',
  };
  const transform = transforms[variant] || transforms.thumb;
  const encodedId = publicId
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/');

  return `https://res.cloudinary.com/${cloudName}/image/upload/${transform}/${encodedId}`;
}

export async function uploadPlayerPhoto(file) {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      'Cloudinary is not configured. Add REACT_APP_CLOUDINARY_CLOUD_NAME and REACT_APP_CLOUDINARY_UPLOAD_PRESET to .env, then restart npm start.'
    );
  }

  const body = new FormData();
  body.append('file', file);
  body.append('upload_preset', uploadPreset);
  body.append('folder', PHOTO_FOLDER);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: 'POST', body }
  );
  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload?.error?.message || 'Cloudinary upload failed.');
  }

  return payload.public_id;
}
