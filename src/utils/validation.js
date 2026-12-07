const PHONE_REGEX = /^03\d{9}$/;
const CNIC_REGEX = /^\d{13}$/;
const DOB_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const SHIRT_NUMBER_REGEX = /^\d{1,3}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const MIN_DOB = '1950-01-01';

export const CITY_OPTIONS = [
  'Chountra',
  'Rawalpindi',
  'Islamabad',
  'Chakri',
  'Gujar Khan',
  'Taxila',
  'Wah Cantt',
  'Kahuta',
  'Kallar Syedan',
  'Attock',
  'Chakwal',
  'Jhelum',
  'Lahore',
  'Faisalabad',
  'Multan',
  'Sialkot',
  'Peshawar',
  'Quetta',
  'Karachi',
  'Other',
];

export const PLAYING_ROLE_OPTIONS = [
  'Batsman',
  'Bowler',
  'All-Rounder',
  'Wicketkeeper-Batsman',
];

export const BATTING_STYLE_OPTIONS = ['Right-Handed', 'Left-Handed'];

export const BOWLING_STYLE_OPTIONS = [
  'Right-Arm Fast',
  'Right-Arm Medium',
  'Left-Arm Fast',
  'Left-Arm Medium',
  'Right-Arm Off Spin',
  'Right-Arm Leg Spin',
  'Left-Arm Orthodox',
  'Left-Arm Chinaman',
  'Does Not Bowl',
];

export const EXPERIENCE_OPTIONS = [
  'Less than 1 year',
  '1-2 years',
  '3-5 years',
  '6-10 years',
  '10+ years',
];

export const UNIFORM_SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', '4XL'];

export const LIMITS = {
  fullName: 80,
  fatherName: 80,
  cnic: 13,
  email: 120,
  phone: 11,
  city: 60,
  address: 250,
  shirtNumber: 3,
  currentClub: 80,
  minDob: MIN_DOB,
  maxPhotoBytes: MAX_PHOTO_BYTES,
  allowedPhotoTypes: ALLOWED_PHOTO_TYPES,
};

export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidCalendarDate(dateStr) {
  if (!DOB_REGEX.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

export function trimFields(values) {
  const cityChoice = (values.city || '').trim();
  const customCity = (values.customCity || '').trim();
  const city = cityChoice === 'Other' ? customCity : cityChoice;

  return {
    fullName: (values.fullName || '').trim(),
    fatherName: (values.fatherName || '').trim(),
    cnic: (values.cnic || '').trim(),
    dateOfBirth: (values.dateOfBirth || '').trim(),
    email: (values.email || '').trim().toLowerCase(),
    phone: (values.phone || '').trim(),
    city,
    address: (values.address || '').trim(),
    playingRole: (values.playingRole || '').trim(),
    battingStyle: (values.battingStyle || '').trim(),
    bowlingStyle: (values.bowlingStyle || '').trim(),
    yearsOfExperience: (values.yearsOfExperience || '').trim(),
    shirtNumber: (values.shirtNumber || '').trim(),
    uniformSize: (values.uniformSize || '').trim(),
    currentClub: (values.currentClub || '').trim(),
  };
}

export function validatePlayerForm(values, photoFile) {
  const data = trimFields(values);
  const errors = {};
  const cityChoice = (values.city || '').trim();
  const today = getTodayDateString();

  if (!data.fullName) {
    errors.fullName = 'Full name is required.';
  } else if (data.fullName.length > LIMITS.fullName) {
    errors.fullName = `Full name must be ${LIMITS.fullName} characters or fewer.`;
  }

  if (!data.fatherName) {
    errors.fatherName = 'Father name is required.';
  } else if (data.fatherName.length > LIMITS.fatherName) {
    errors.fatherName = `Father name must be ${LIMITS.fatherName} characters or fewer.`;
  }

  if (!data.cnic) {
    errors.cnic = 'CNIC is required.';
  } else if (!CNIC_REGEX.test(data.cnic)) {
    errors.cnic = 'CNIC must be exactly 13 digits (without dashes).';
  }

  if (!data.dateOfBirth) {
    errors.dateOfBirth = 'Date of birth is required.';
  } else if (!isValidCalendarDate(data.dateOfBirth)) {
    errors.dateOfBirth = 'Enter a valid date of birth.';
  } else if (data.dateOfBirth < MIN_DOB || data.dateOfBirth > today) {
    errors.dateOfBirth = `Date of birth must be between ${MIN_DOB} and ${today}.`;
  }

  if (!data.email) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(data.email)) {
    errors.email = 'Enter a valid email address.';
  } else if (data.email.length > LIMITS.email) {
    errors.email = `Email must be ${LIMITS.email} characters or fewer.`;
  }

  if (!data.phone) {
    errors.phone = 'Mobile number is required.';
  } else if (!PHONE_REGEX.test(data.phone)) {
    errors.phone = 'Enter an 11-digit mobile number starting with 03 (e.g. 03XXXXXXXXX).';
  }

  if (!cityChoice) {
    errors.city = 'City is required.';
  } else if (cityChoice === 'Other' && !data.city) {
    errors.customCity = 'Please enter your city name.';
  } else if (data.city.length > LIMITS.city) {
    const key = cityChoice === 'Other' ? 'customCity' : 'city';
    errors[key] = `City must be ${LIMITS.city} characters or fewer.`;
  }

  if (!data.address) {
    errors.address = 'Address is required.';
  } else if (data.address.length > LIMITS.address) {
    errors.address = `Address must be ${LIMITS.address} characters or fewer.`;
  }

  if (!PLAYING_ROLE_OPTIONS.includes(data.playingRole)) {
    errors.playingRole = 'Please select a playing role.';
  }

  if (!BATTING_STYLE_OPTIONS.includes(data.battingStyle)) {
    errors.battingStyle = 'Please select a batting style.';
  }

  if (!BOWLING_STYLE_OPTIONS.includes(data.bowlingStyle)) {
    errors.bowlingStyle = 'Please select a bowling style.';
  }

  if (!EXPERIENCE_OPTIONS.includes(data.yearsOfExperience)) {
    errors.yearsOfExperience = 'Please select your years of experience.';
  }

  if (!data.shirtNumber) {
    errors.shirtNumber = 'Shirt number is required.';
  } else if (!SHIRT_NUMBER_REGEX.test(data.shirtNumber)) {
    errors.shirtNumber = 'Shirt number must be between 0 and 999.';
  }

  if (!UNIFORM_SIZE_OPTIONS.includes(data.uniformSize)) {
    errors.uniformSize = 'Please select a uniform size.';
  }

  if (data.currentClub.length > LIMITS.currentClub) {
    errors.currentClub = `Current club must be ${LIMITS.currentClub} characters or fewer.`;
  }

  if (!photoFile) {
    errors.photo = 'Player photo is required.';
  } else if (!ALLOWED_PHOTO_TYPES.includes(photoFile.type)) {
    errors.photo = 'Photo must be JPG, PNG, or WebP.';
  } else if (photoFile.size > MAX_PHOTO_BYTES) {
    errors.photo = 'Photo must be 2 MB or smaller.';
  }

  return { data, errors, isValid: Object.keys(errors).length === 0 };
}
