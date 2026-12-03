# Chountra Super League — Player Registration

React (CRA) app for CSL S1 player registration. Firebase Auth + Firestore for data; Cloudinary for player photos.

## Quick start

1. Copy `.env.example` to `.env` and fill in Firebase + Cloudinary values.
2. `npm install`
3. `npm start`

Routes:
- `/` home
- `/register` public registration
- `/admin/login` admin sign-in
- `/admin` protected dashboard

Run locally with `npm start`. Do not deploy the app unless you choose to later.

## Cloudinary (player photos)

1. Create a [Cloudinary](https://cloudinary.com) account and copy the **cloud name**.
2. Go to **Settings → Upload → Upload presets → Add upload preset**.
3. Set **Signing mode** to **Unsigned**.
4. Set **Folder** to `player-photos`.
5. Turn **Overwrite** off and **Unique filename** on.
6. Limit formats to jpg, png, webp and max file size to 2 MB if the UI offers those options.
7. Save the preset name.
8. Put both values in `.env`:

```
REACT_APP_CLOUDINARY_CLOUD_NAME=your_cloud_name
REACT_APP_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset
```

9. Restart `npm start` so Create React App reloads env vars.

The app stores the Cloudinary `public_id` in Firestore (`photoPath`), not a full CDN URL. Admin thumbnails and full-size views are built from that id.

Do not put your Cloudinary API secret in the React app. Deleting a player removes the Firestore record; remove leftover files from the Cloudinary Media Library if needed.
"# chontraleague" 
