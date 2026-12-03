export default function PhotoPreview({ file, previewUrl, onClear }) {
  if (!file || !previewUrl) return null;

  return (
    <div className="photo-preview">
      <img src={previewUrl} alt="Selected player preview" />
      <div className="photo-preview-meta">
        <p>
          {file.name} · {(file.size / 1024).toFixed(0)} KB
        </p>
        <button type="button" className="btn btn-ghost" onClick={onClear}>
          Remove photo
        </button>
      </div>
    </div>
  );
}
