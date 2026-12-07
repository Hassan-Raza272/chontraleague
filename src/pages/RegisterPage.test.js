import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { setDoc } from 'firebase/firestore';
import { uploadPlayerPhoto } from '../lib/cloudinary';

jest.mock('../lib/firebase', () => ({
  auth: {},
  db: {},
}));

jest.mock('../lib/cloudinary', () => ({
  uploadPlayerPhoto: jest.fn(),
}));

jest.mock('firebase/firestore', () => ({
  doc: jest.fn((_db, col, id) => `${col}/${id}`),
  serverTimestamp: jest.fn(() => 'SERVER_TIMESTAMP'),
  setDoc: jest.fn(),
}));

import RegisterPage from './RegisterPage';

beforeEach(() => {
  URL.createObjectURL = jest.fn(() => 'blob:mock-preview');
  URL.revokeObjectURL = jest.fn();
  uploadPlayerPhoto.mockResolvedValue('player-photos/ali.jpg');
  setDoc.mockResolvedValue(undefined);
});

test('renders new registration fields with max lengths, date picker, and dropdowns', () => {
  render(<RegisterPage />);

  const cnicInput = screen.getByLabelText(/CNIC/i);
  expect(cnicInput).toHaveAttribute('maxlength', '13');

  const phoneInput = screen.getByLabelText(/Mobile Number/i);
  expect(phoneInput).toHaveAttribute('maxlength', '11');

  const dobInput = screen.getByLabelText(/Date of Birth/i);
  expect(dobInput).toHaveAttribute('type', 'date');

  expect(screen.getByLabelText(/^City$/i).tagName).toBe('SELECT');
  expect(
    screen.queryByRole('option', { name: 'Chountra' })
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole('option', { name: 'Chakri' })
  ).not.toBeInTheDocument();
  expect(screen.getByLabelText(/Playing Role/i).tagName).toBe('SELECT');
  expect(screen.getByLabelText(/Batting Style/i).tagName).toBe('SELECT');
  expect(screen.getByLabelText(/Bowling Style/i).tagName).toBe('SELECT');
  expect(screen.getByLabelText(/Years of Experience/i).tagName).toBe('SELECT');
  expect(screen.getByLabelText(/Uniform Size/i).tagName).toBe('SELECT');
  expect(screen.getByRole('option', { name: '4XL' })).toBeInTheDocument();
  expect(screen.getByLabelText(/Preferred Shirt Number/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/Current Club/i)).toBeInTheDocument();
});

test('sanitizes and caps mobile to 11 digits and CNIC to 13 digits', () => {
  render(<RegisterPage />);

  const phoneInput = screen.getByLabelText(/Mobile Number/i);
  fireEvent.change(phoneInput, {
    target: { name: 'phone', value: '0300-123456789' },
  });
  expect(phoneInput).toHaveValue('03001234567');

  const cnicInput = screen.getByLabelText(/CNIC/i);
  fireEvent.change(cnicInput, {
    target: { name: 'cnic', value: '37405-1234567-199' },
  });
  expect(cnicInput).toHaveValue('3740512345671');
});

test('shows custom city input when Other is selected in City dropdown', () => {
  render(<RegisterPage />);

  expect(
    screen.queryByLabelText(/Enter City \/ Town Name/i)
  ).not.toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/^City$/i), {
    target: { name: 'city', value: 'Other' },
  });

  expect(
    screen.getByLabelText(/Enter City \/ Town Name/i)
  ).toBeInTheDocument();
});

test('shows premium Registration Complete modal after successful submission and closes on Done', async () => {
  render(<RegisterPage />);

  fireEvent.change(screen.getByLabelText(/Full Name/i), {
    target: { name: 'fullName', value: 'Ali Raza' },
  });
  fireEvent.change(screen.getByLabelText(/Father Name/i), {
    target: { name: 'fatherName', value: 'Muhammad Tariq' },
  });
  fireEvent.change(screen.getByLabelText(/CNIC/i), {
    target: { name: 'cnic', value: '3740512345671' },
  });
  fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
    target: { name: 'dateOfBirth', value: '2001-05-14' },
  });
  fireEvent.change(screen.getByLabelText(/Email/i), {
    target: { name: 'email', value: 'ali.raza@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/Mobile Number/i), {
    target: { name: 'phone', value: '03001234567' },
  });
  fireEvent.change(screen.getByLabelText(/^City$/i), {
    target: { name: 'city', value: 'Rawalpindi' },
  });
  fireEvent.change(screen.getByLabelText(/Address/i), {
    target: { name: 'address', value: 'Main Bazaar, Chountra' },
  });
  fireEvent.change(screen.getByLabelText(/Playing Role/i), {
    target: { name: 'playingRole', value: 'All-Rounder' },
  });
  fireEvent.change(screen.getByLabelText(/Batting Style/i), {
    target: { name: 'battingStyle', value: 'Right-Handed' },
  });
  fireEvent.change(screen.getByLabelText(/Bowling Style/i), {
    target: { name: 'bowlingStyle', value: 'Right-Arm Medium' },
  });
  fireEvent.change(screen.getByLabelText(/Years of Experience/i), {
    target: { name: 'yearsOfExperience', value: '3-5 years' },
  });
  fireEvent.change(screen.getByLabelText(/Preferred Shirt Number/i), {
    target: { name: 'shirtNumber', value: '18' },
  });
  fireEvent.change(screen.getByLabelText(/Uniform Size/i), {
    target: { name: 'uniformSize', value: '4XL' },
  });

  const file = new File(['avatar'], 'ali.jpg', { type: 'image/jpeg' });
  fireEvent.change(screen.getByLabelText(/Player Photo/i), {
    target: { files: [file] },
  });

  fireEvent.click(screen.getByRole('button', { name: /Submit registration/i }));

  const dialog = await screen.findByRole('dialog');
  expect(dialog).toBeInTheDocument();
  expect(screen.getByText('Registration Complete')).toBeInTheDocument();
  expect(screen.getByText('Ali Raza')).toBeInTheDocument();
  expect(screen.getByText('#18')).toBeInTheDocument();
  expect(screen.getByText('ali.raza@example.com')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /Done/i }));
  await waitFor(() => {
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
