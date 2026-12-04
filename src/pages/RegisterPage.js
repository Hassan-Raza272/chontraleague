import { useEffect, useRef, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import BrandLogo from '../components/BrandLogo';
import PhotoPreview from '../components/PhotoPreview';
import { uploadPlayerPhoto } from '../lib/cloudinary';
import { db } from '../lib/firebase';
import {
  BATTING_STYLE_OPTIONS,
  BOWLING_STYLE_OPTIONS,
  CITY_OPTIONS,
  EXPERIENCE_OPTIONS,
  LIMITS,
  PLAYING_ROLE_OPTIONS,
  UNIFORM_SIZE_OPTIONS,
  getTodayDateString,
  validatePlayerForm,
} from '../utils/validation';

const EMPTY_FORM = {
  fullName: '',
  fatherName: '',
  cnic: '',
  dateOfBirth: '',
  email: '',
  phone: '',
  city: '',
  customCity: '',
  address: '',
  playingRole: '',
  battingStyle: '',
  bowlingStyle: '',
  yearsOfExperience: '',
  shirtNumber: '',
  uniformSize: '',
  currentClub: '',
};

const DIGIT_LIMITS = {
  phone: LIMITS.phone,
  cnic: LIMITS.cnic,
  shirtNumber: LIMITS.shirtNumber,
};

function SelectField({
  label,
  name,
  value,
  options,
  placeholder,
  onChange,
  disabled,
  error,
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error && <em className="field-error">{error}</em>}
    </label>
  );
}

export default function RegisterPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [photoFile, setPhotoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [completedPlayer, setCompletedPlayer] = useState(null);
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef(null);
  const today = getTodayDateString();

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!completedPlayer) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setCompletedPlayer(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [completedPlayer]);

  function updateField(event) {
    const { name, value } = event.target;
    const digitLimit = DIGIT_LIMITS[name];
    const nextValue = digitLimit
      ? value.replace(/\D/g, '').slice(0, digitLimit)
      : value;

    setForm((prev) => ({
      ...prev,
      [name]: nextValue,
      ...(name === 'city' && nextValue !== 'Other' ? { customCity: '' } : {}),
    }));
  }

  function onPhotoChange(event) {
    const file = event.target.files?.[0] || null;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPhotoFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : '');
  }

  function clearPhoto() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPhotoFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setCompletedPlayer(null);
    setFormError('');

    const { data, errors: nextErrors, isValid } = validatePlayerForm(
      form,
      photoFile
    );
    setErrors(nextErrors);
    if (!isValid) return;

    setSaving(true);
    try {
      const photoPath = await uploadPlayerPhoto(photoFile);

      await setDoc(doc(db, 'players', data.email), {
        fullName: data.fullName,
        fatherName: data.fatherName,
        cnic: data.cnic,
        dateOfBirth: data.dateOfBirth,
        email: data.email,
        phone: data.phone,
        city: data.city,
        address: data.address,
        playingRole: data.playingRole,
        battingStyle: data.battingStyle,
        bowlingStyle: data.bowlingStyle,
        yearsOfExperience: data.yearsOfExperience,
        shirtNumber: data.shirtNumber,
        uniformSize: data.uniformSize,
        currentClub: data.currentClub,
        photoPath,
        createdAt: serverTimestamp(),
      });

      setForm(EMPTY_FORM);
      clearPhoto();
      setErrors({});
      setCompletedPlayer({
        fullName: data.fullName,
        playingRole: data.playingRole,
        shirtNumber: data.shirtNumber,
        uniformSize: data.uniformSize,
        city: data.city,
        email: data.email,
      });
    } catch (error) {
      console.error(error);
      if (error?.code === 'permission-denied') {
        setFormError(
          'Could not save registration. This email may already be registered, or App Check / rules blocked the write.'
        );
      } else {
        setFormError(
          error?.message || 'Registration failed. Please try again.'
        );
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <BrandLogo className="panel-emblem" size="lg" />
        <h1>Player registration</h1>
        <p>Season 1 — enter your details and a clear player photo.</p>
      </div>

      {formError && (
        <div className="alert alert-error" role="alert">
          {formError}
        </div>
      )}

      <form className="form-grid" onSubmit={handleSubmit} noValidate>
        <h2 className="form-section-title field-full">Personal details</h2>

        <label className="field">
          <span>Full Name</span>
          <input
            name="fullName"
            value={form.fullName}
            onChange={updateField}
            maxLength={LIMITS.fullName}
            autoComplete="name"
            disabled={saving}
          />
          {errors.fullName && <em className="field-error">{errors.fullName}</em>}
        </label>

        <label className="field">
          <span>Father Name</span>
          <input
            name="fatherName"
            value={form.fatherName}
            onChange={updateField}
            maxLength={LIMITS.fatherName}
            disabled={saving}
          />
          {errors.fatherName && (
            <em className="field-error">{errors.fatherName}</em>
          )}
        </label>

        <label className="field">
          <span>CNIC (13 digits, no dashes)</span>
          <input
            name="cnic"
            value={form.cnic}
            onChange={updateField}
            placeholder="e.g. 3740512345671"
            inputMode="numeric"
            maxLength={LIMITS.cnic}
            disabled={saving}
          />
          {errors.cnic && <em className="field-error">{errors.cnic}</em>}
        </label>

        <label className="field">
          <span>Date of Birth</span>
          <input
            type="date"
            name="dateOfBirth"
            value={form.dateOfBirth}
            onChange={updateField}
            min={LIMITS.minDob}
            max={today}
            disabled={saving}
          />
          {errors.dateOfBirth && (
            <em className="field-error">{errors.dateOfBirth}</em>
          )}
        </label>

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={updateField}
            maxLength={LIMITS.email}
            autoComplete="email"
            disabled={saving}
          />
          {errors.email && <em className="field-error">{errors.email}</em>}
        </label>

        <label className="field">
          <span>Mobile Number (11 digits)</span>
          <input
            name="phone"
            value={form.phone}
            onChange={updateField}
            placeholder="03XXXXXXXXX"
            inputMode="numeric"
            maxLength={LIMITS.phone}
            autoComplete="tel"
            disabled={saving}
          />
          {errors.phone && <em className="field-error">{errors.phone}</em>}
        </label>

        <SelectField
          label="City"
          name="city"
          value={form.city}
          options={CITY_OPTIONS}
          placeholder="Select your city"
          onChange={updateField}
          disabled={saving}
          error={errors.city}
        />

        {form.city === 'Other' && (
          <label className="field">
            <span>Enter City / Town Name</span>
            <input
              name="customCity"
              value={form.customCity}
              onChange={updateField}
              placeholder="Enter city or town"
              maxLength={LIMITS.city}
              disabled={saving}
            />
            {errors.customCity && (
              <em className="field-error">{errors.customCity}</em>
            )}
          </label>
        )}

        <label className="field field-full">
          <span>Address</span>
          <textarea
            name="address"
            rows={3}
            value={form.address}
            onChange={updateField}
            maxLength={LIMITS.address}
            disabled={saving}
          />
          {errors.address && <em className="field-error">{errors.address}</em>}
        </label>

        <h2 className="form-section-title field-full">Cricket profile &amp; kit</h2>

        <SelectField
          label="Playing Role"
          name="playingRole"
          value={form.playingRole}
          options={PLAYING_ROLE_OPTIONS}
          placeholder="Select playing role"
          onChange={updateField}
          disabled={saving}
          error={errors.playingRole}
        />

        <SelectField
          label="Batting Style"
          name="battingStyle"
          value={form.battingStyle}
          options={BATTING_STYLE_OPTIONS}
          placeholder="Select batting style"
          onChange={updateField}
          disabled={saving}
          error={errors.battingStyle}
        />

        <SelectField
          label="Bowling Style"
          name="bowlingStyle"
          value={form.bowlingStyle}
          options={BOWLING_STYLE_OPTIONS}
          placeholder="Select bowling style"
          onChange={updateField}
          disabled={saving}
          error={errors.bowlingStyle}
        />

        <SelectField
          label="Years of Experience"
          name="yearsOfExperience"
          value={form.yearsOfExperience}
          options={EXPERIENCE_OPTIONS}
          placeholder="Select experience"
          onChange={updateField}
          disabled={saving}
          error={errors.yearsOfExperience}
        />

        <label className="field">
          <span>Preferred Shirt Number</span>
          <input
            name="shirtNumber"
            value={form.shirtNumber}
            onChange={updateField}
            placeholder="e.g. 7 or 18"
            inputMode="numeric"
            maxLength={LIMITS.shirtNumber}
            disabled={saving}
          />
          {errors.shirtNumber && (
            <em className="field-error">{errors.shirtNumber}</em>
          )}
        </label>

        <SelectField
          label="Uniform Size"
          name="uniformSize"
          value={form.uniformSize}
          options={UNIFORM_SIZE_OPTIONS}
          placeholder="Select uniform size"
          onChange={updateField}
          disabled={saving}
          error={errors.uniformSize}
        />

        <label className="field field-full">
          <span>Current Club (optional)</span>
          <input
            name="currentClub"
            value={form.currentClub}
            onChange={updateField}
            placeholder="Club or academy name (leave blank if unattached)"
            maxLength={LIMITS.currentClub}
            disabled={saving}
          />
          {errors.currentClub && (
            <em className="field-error">{errors.currentClub}</em>
          )}
        </label>

        <h2 className="form-section-title field-full">Player photo</h2>

        <label className="field field-full">
          <span>Player Photo (JPG, PNG, WebP · max 2 MB)</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onPhotoChange}
            disabled={saving}
          />
          {errors.photo && <em className="field-error">{errors.photo}</em>}
        </label>

        <div className="field-full">
          <PhotoPreview
            file={photoFile}
            previewUrl={previewUrl}
            onClear={clearPhoto}
          />
        </div>

        <div className="form-actions field-full">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Submit registration'}
          </button>
        </div>
      </form>

      {completedPlayer && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="registration-complete-title"
          onClick={() => setCompletedPlayer(null)}
        >
          <div
            className="success-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="success-modal-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12.5L9.5 17L19 7.5"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <span className="success-modal-eyebrow">
              CSL Season 1 · Official Entry
            </span>

            <h2 id="registration-complete-title" className="success-modal-title">
              Registration Complete
            </h2>

            <p className="success-modal-copy">
              Welcome to <strong>Chountra Super League</strong>,{' '}
              <strong>{completedPlayer.fullName}</strong>. Your player profile
              has been submitted for Season 1 review.
            </p>

            <div className="success-modal-summary">
              <div className="success-summary-item">
                <span>Role</span>
                <strong>{completedPlayer.playingRole}</strong>
              </div>
              <div className="success-summary-item">
                <span>Shirt #</span>
                <strong>#{completedPlayer.shirtNumber}</strong>
              </div>
              <div className="success-summary-item">
                <span>Kit Size</span>
                <strong>{completedPlayer.uniformSize}</strong>
              </div>
              <div className="success-summary-item">
                <span>City</span>
                <strong>{completedPlayer.city}</strong>
              </div>
            </div>

            <p className="success-modal-note">
              Registered under <span>{completedPlayer.email}</span>
            </p>

            <div className="success-modal-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setCompletedPlayer(null)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
