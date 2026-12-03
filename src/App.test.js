import { render, screen } from '@testing-library/react';

jest.mock('./lib/firebase', () => ({
  auth: {},
  db: {},
}));

jest.mock('firebase/auth', () => ({
  onAuthStateChanged: (_auth, callback) => {
    callback(null);
    return () => {};
  },
  signInWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
}));

import App from './App';

test('renders Chountra Super League brand', () => {
  render(<App />);
  expect(screen.getAllByText(/Chountra Super League/i).length).toBeGreaterThan(0);
});
