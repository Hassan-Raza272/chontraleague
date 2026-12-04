import { render, screen } from '@testing-library/react';
import PlayerTable from './PlayerTable';

const SAMPLE_PLAYER = {
  id: 'ali.raza@example.com',
  fullName: 'Ali Raza',
  fatherName: 'Muhammad Tariq',
  cnic: '3740512345671',
  dateOfBirth: '2001-05-14',
  phone: '03001234567',
  email: 'ali.raza@example.com',
  city: 'Chountra',
  address: 'Main Bazaar, Chountra, Rawalpindi',
  playingRole: 'All-Rounder',
  battingStyle: 'Right-Handed',
  bowlingStyle: 'Right-Arm Medium',
  yearsOfExperience: '3-5 years',
  shirtNumber: '18',
  uniformSize: 'L',
  currentClub: 'Chountra XI',
  createdAt: 1700000000000,
};

afterEach(() => {
  delete window.matchMedia;
});

test('renders limited essential player details in the dashboard list', () => {
  render(
    <PlayerTable
      players={[SAMPLE_PLAYER]}
      page={1}
      onPageChange={() => {}}
      photoUrls={{ [SAMPLE_PLAYER.id]: 'https://example.com/photo.jpg' }}
      onViewPhoto={() => {}}
      onDelete={() => {}}
      deletingId=""
    />
  );

  // Essential summary fields shown in the dashboard list
  expect(screen.getByText('Ali Raza')).toBeInTheDocument();
  expect(screen.getByText('Muhammad Tariq')).toBeInTheDocument();
  expect(screen.getByText('03001234567')).toBeInTheDocument();
  expect(screen.getByText('Chountra')).toBeInTheDocument();
  expect(screen.getByText('All-Rounder')).toBeInTheDocument();
  expect(screen.getByText('#18')).toBeInTheDocument();
  expect(screen.getByText('L')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /^View$/i })).toBeInTheDocument();

  // Secondary details stay inside the View modal rather than cluttering the table
  expect(screen.queryByText('3740512345671')).not.toBeInTheDocument();
  expect(
    screen.queryByText('Main Bazaar, Chountra, Rawalpindi')
  ).not.toBeInTheDocument();
  expect(screen.queryByText('Chountra XI')).not.toBeInTheDocument();
});

test('removes Previous and Next buttons and shows all players on mobile view', () => {
  window.matchMedia = jest.fn().mockImplementation(() => ({
    matches: true,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));

  const players = Array.from({ length: 12 }, (_, index) => ({
    ...SAMPLE_PLAYER,
    id: `player${index + 1}@example.com`,
    email: `player${index + 1}@example.com`,
    fullName: `Player ${index + 1}`,
  }));

  render(
    <PlayerTable
      players={players}
      page={1}
      onPageChange={() => {}}
      photoUrls={{}}
      onViewPhoto={() => {}}
      onDelete={() => {}}
      deletingId=""
    />
  );

  expect(screen.queryByRole('button', { name: /Previous/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Next/i })).not.toBeInTheDocument();
  expect(screen.getByText('Player 12')).toBeInTheDocument();
  expect(screen.getAllByText('S/O Muhammad Tariq')).toHaveLength(12);
});
