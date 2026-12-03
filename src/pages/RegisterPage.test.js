import { fireEvent, render, screen } from '@testing-library/react';

jest.mock('../lib/firebase', () => ({
  auth: {},
  db: {},
}));

jest.mock('../lib/cloudinary', () => ({
  uploadPlayerPhoto: jest.fn(),
}));

import RegisterPage from './RegisterPage';

test('renders new registration fields with max lengths, date picker, and dropdowns', () => {
  render(<RegisterPage />);

  const cnicInput = screen.getByLabelText(/CNIC/i);
  expect(cnicInput).toHaveAttribute('maxlength', '13');

  const phoneInput = screen.getByLabelText(/Mobile Number/i);
  expect(phoneInput).toHaveAttribute('maxlength', '11');

  const dobInput = screen.getByLabelText(/Date of Birth/i);
  expect(dobInput).toHaveAttribute('type', 'date');

  expect(screen.getByLabelText(/^City$/i).tagName).toBe('SELECT');
  expect(screen.getByLabelText(/Playing Role/i).tagName).toBe('SELECT');
  expect(screen.getByLabelText(/Batting Style/i).tagName).toBe('SELECT');
  expect(screen.getByLabelText(/Bowling Style/i).tagName).toBe('SELECT');
  expect(screen.getByLabelText(/Years of Experience/i).tagName).toBe('SELECT');
  expect(screen.getByLabelText(/Uniform Size/i).tagName).toBe('SELECT');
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
