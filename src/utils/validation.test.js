import { playersToCsv } from './csvExport';
import { validatePlayerForm } from './validation';

const VALID_PHOTO = {
  type: 'image/jpeg',
  size: 1024 * 100,
};

function makeValidValues(overrides = {}) {
  return {
    fullName: 'Ali Raza',
    fatherName: 'Muhammad Tariq',
    cnic: '3740512345671',
    dateOfBirth: '2001-05-14',
    email: 'ali.raza@example.com',
    phone: '03001234567',
    city: 'Chountra',
    customCity: '',
    address: 'Main Bazaar, Chountra, Rawalpindi',
    playingRole: 'All-Rounder',
    battingStyle: 'Right-Handed',
    bowlingStyle: 'Right-Arm Medium',
    yearsOfExperience: '3-5 years',
    shirtNumber: '18',
    uniformSize: 'L',
    currentClub: 'Chountra XI',
    ...overrides,
  };
}

test('validatePlayerForm accepts a complete valid player payload', () => {
  const result = validatePlayerForm(makeValidValues(), VALID_PHOTO);
  expect(result.isValid).toBe(true);
  expect(result.errors).toEqual({});
  expect(result.data.cnic).toBe('3740512345671');
  expect(result.data.phone).toBe('03001234567');
  expect(result.data.city).toBe('Chountra');
});

test('validatePlayerForm enforces 11-digit mobile and 13-digit CNIC', () => {
  const invalid = validatePlayerForm(
    makeValidValues({
      phone: '+923001234567',
      cnic: '374051234567',
    }),
    VALID_PHOTO
  );
  expect(invalid.isValid).toBe(false);
  expect(invalid.errors.phone).toBeDefined();
  expect(invalid.errors.cnic).toBeDefined();
});

test('validatePlayerForm resolves customCity when Other is chosen', () => {
  const missingCustom = validatePlayerForm(
    makeValidValues({ city: 'Other', customCity: '' }),
    VALID_PHOTO
  );
  expect(missingCustom.isValid).toBe(false);
  expect(missingCustom.errors.customCity).toBeDefined();

  const withCustom = validatePlayerForm(
    makeValidValues({ city: 'Other', customCity: 'Morgah' }),
    VALID_PHOTO
  );
  expect(withCustom.isValid).toBe(true);
  expect(withCustom.data.city).toBe('Morgah');
});

test('validatePlayerForm allows empty optional currentClub and rejects future DOB', () => {
  const res = validatePlayerForm(
    makeValidValues({ currentClub: '', dateOfBirth: '2099-01-01' }),
    VALID_PHOTO
  );
  expect(res.isValid).toBe(false);
  expect(res.errors.currentClub).toBeUndefined();
  expect(res.errors.dateOfBirth).toBeDefined();
});

test('playersToCsv includes all new player fields', () => {
  const csv = playersToCsv([makeValidValues({ createdAt: 1700000000000 })]);
  const [headerLine, rowLine] = csv.split('\r\n');
  expect(headerLine).toContain('CNIC,Date of Birth');
  expect(headerLine).toContain(
    'Playing Role,Batting Style,Bowling Style,Years of Experience,Shirt Number,Uniform Size,Current Club'
  );
  expect(rowLine).toContain('3740512345671');
  expect(rowLine).toContain('2001-05-14');
  expect(rowLine).toContain('All-Rounder');
  expect(rowLine).toContain('Chountra XI');
});
