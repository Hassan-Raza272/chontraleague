import { render, screen } from '@testing-library/react';
import PlayerTable from './PlayerTable';

test('renders all player details without registered timestamp in the admin table', () => {
  const player = {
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

  render(
    <PlayerTable
      players={[player]}
      page={1}
      onPageChange={() => {}}
      photoUrls={{ [player.id]: 'https://example.com/photo.jpg' }}
      onViewPhoto={() => {}}
      onDelete={() => {}}
      deletingId=""
    />
  );

  expect(screen.queryByText(/^Registered$/i)).not.toBeInTheDocument();
  expect(screen.getByText('Ali Raza')).toBeInTheDocument();
  expect(screen.getByText('Muhammad Tariq')).toBeInTheDocument();
  expect(screen.getByText('3740512345671')).toBeInTheDocument();
  expect(screen.getByText('2001-05-14')).toBeInTheDocument();
  expect(screen.getByText('03001234567')).toBeInTheDocument();
  expect(screen.getByText('ali.raza@example.com')).toBeInTheDocument();
  expect(screen.getByText('Chountra')).toBeInTheDocument();
  expect(
    screen.getByText('Main Bazaar, Chountra, Rawalpindi')
  ).toBeInTheDocument();
  expect(screen.getByText('All-Rounder')).toBeInTheDocument();
  expect(screen.getByText('Right-Handed')).toBeInTheDocument();
  expect(screen.getByText('Right-Arm Medium')).toBeInTheDocument();
  expect(screen.getByText('3-5 years')).toBeInTheDocument();
  expect(screen.getByText('#18')).toBeInTheDocument();
  expect(screen.getByText('L')).toBeInTheDocument();
  expect(screen.getByText('Chountra XI')).toBeInTheDocument();
});
