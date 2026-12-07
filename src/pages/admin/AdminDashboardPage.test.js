import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { deleteDoc, getDocs, orderBy } from 'firebase/firestore';
import { downloadPlayersPdf } from '../../utils/pdfExport';
import AdminDashboardPage from './AdminDashboardPage';

jest.mock('../../utils/pdfExport', () => ({
  downloadPlayersPdf: jest.fn(),
}));

jest.mock('../../lib/firebase', () => ({
  auth: {},
  db: {},
}));

jest.mock('../../lib/cloudinary', () => ({
  cloudinaryImageUrl: (path) => `https://example.com/${path}`,
}));

jest.mock('firebase/firestore', () => ({
  collection: jest.fn(),
  deleteDoc: jest.fn(),
  doc: jest.fn(),
  getDocs: jest.fn(),
  orderBy: jest.fn(),
  query: jest.fn(),
}));

const MOCK_PLAYERS = [
  {
    id: 'usman@example.com',
    fullName: 'Usman',
    fatherName: 'Mehrban',
    cnic: '3740555678765',
    dateOfBirth: '2004-09-21',
    phone: '03001112233',
    email: 'usman@example.com',
    city: 'Rawalpindi',
    address: 'Chountra Road, Rawalpindi',
    playingRole: 'Batsman',
    battingStyle: 'Right-Handed',
    bowlingStyle: 'Does Not Bowl',
    yearsOfExperience: '1-2 years',
    shirtNumber: '10',
    uniformSize: 'M',
    currentClub: 'Chountra XI',
    photoPath: 'player-photos/usman.jpg',
  },
  {
    id: 'bilal@example.com',
    fullName: 'Bilal Ahmed',
    fatherName: 'Tariq Mahmood',
    cnic: '3740511223344',
    dateOfBirth: '2000-03-11',
    phone: '03112223344',
    email: 'bilal@example.com',
    city: 'Chountra',
    address: 'Main Bazaar, Chountra',
    playingRole: 'Bowler',
    battingStyle: 'Left-Handed',
    bowlingStyle: 'Left-Arm Fast',
    yearsOfExperience: '6-10 years',
    shirtNumber: '24',
    uniformSize: 'L',
    currentClub: 'Stars Club',
    photoPath: 'player-photos/bilal.jpg',
  },
  {
    id: 'hamza@example.com',
    fullName: 'Hamza Khan',
    fatherName: 'Sajid Khan',
    cnic: '3740599887766',
    dateOfBirth: '2002-07-05',
    phone: '03213334455',
    email: 'hamza@example.com',
    city: 'Chountra',
    address: 'Sector 2, Chountra',
    playingRole: 'All-Rounder',
    battingStyle: 'Right-Handed',
    bowlingStyle: 'Right-Arm Medium',
    yearsOfExperience: '3-5 years',
    shirtNumber: '7',
    uniformSize: 'L',
    currentClub: 'Chountra XI',
    photoPath: 'player-photos/hamza.jpg',
  },
];

beforeEach(() => {
  deleteDoc.mockResolvedValue(undefined);
  getDocs.mockResolvedValue({
    docs: MOCK_PLAYERS.map((player) => ({
      id: player.id,
      data: () => ({
        ...player,
        createdAt: { toMillis: () => 1700000000000 },
      }),
    })),
  });
});

test('loads players in ascending registration order (oldest first)', async () => {
  render(<AdminDashboardPage />);

  await waitFor(() => {
    expect(screen.getByText('Usman')).toBeInTheDocument();
  });

  expect(orderBy).toHaveBeenCalledWith('createdAt', 'asc');
});

test('supports combining Kit Size and Playing Role filters and clearing filters', async () => {
  render(<AdminDashboardPage />);

  await waitFor(() => {
    expect(screen.getByText('Usman')).toBeInTheDocument();
  });
  expect(screen.queryByLabelText(/Batting Style/i)).not.toBeInTheDocument();
  expect(screen.queryByLabelText(/Bowling Style/i)).not.toBeInTheDocument();
  expect(screen.queryByLabelText(/Experience/i)).not.toBeInTheDocument();
  expect(screen.queryByLabelText(/^City$/i)).not.toBeInTheDocument();
  expect(screen.getByText('Bilal Ahmed')).toBeInTheDocument();
  expect(screen.getByText('Hamza Khan')).toBeInTheDocument();
  expect(screen.getByText('3 players')).toBeInTheDocument();

  // Filter by Kit Size = L (matches Bilal Ahmed and Hamza Khan)
  fireEvent.change(screen.getByLabelText(/Kit Size/i), {
    target: { value: 'L' },
  });
  expect(screen.queryByText('Usman')).not.toBeInTheDocument();
  expect(screen.getByText('Bilal Ahmed')).toBeInTheDocument();
  expect(screen.getByText('Hamza Khan')).toBeInTheDocument();
  expect(screen.getByText('2 of 3 players')).toBeInTheDocument();

  // Combine with Playing Role = All-Rounder (matches only Hamza Khan)
  fireEvent.change(screen.getByLabelText(/Playing Role/i), {
    target: { value: 'All-Rounder' },
  });
  expect(screen.queryByText('Bilal Ahmed')).not.toBeInTheDocument();
  expect(screen.getByText('Hamza Khan')).toBeInTheDocument();
  expect(screen.getByText('1 of 3 players')).toBeInTheDocument();

  // Clear filters restores all 3 players
  fireEvent.click(screen.getByRole('button', { name: /Clear filters/i }));
  expect(screen.getByText('Usman')).toBeInTheDocument();
  expect(screen.getByText('Bilal Ahmed')).toBeInTheDocument();
  expect(screen.getByText('Hamza Khan')).toBeInTheDocument();
  expect(screen.getByText('3 players')).toBeInTheDocument();

  // Clicking View shows all player details in the modal
  const viewButtons = screen.getAllByRole('button', { name: /^View$/i });
  fireEvent.click(viewButtons[0]);

  const modal = screen.getByRole('dialog');
  expect(modal).toBeInTheDocument();
  expect(screen.getByText('3740555678765')).toBeInTheDocument();
  expect(screen.getByText('2004-09-21')).toBeInTheDocument();
  expect(screen.getByText('usman@example.com')).toBeInTheDocument();
  expect(screen.getByText('Chountra Road, Rawalpindi')).toBeInTheDocument();
  expect(screen.getByText('Right-Handed')).toBeInTheDocument();
  expect(screen.getByText('Does Not Bowl')).toBeInTheDocument();
  expect(screen.getByText('1-2 years')).toBeInTheDocument();
  expect(screen.getByText('Chountra XI')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /Close/i }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('opens confirmation modal when clicking Delete and deletes player on confirm', async () => {
  render(<AdminDashboardPage />);

  await waitFor(() => {
    expect(screen.getByText('Usman')).toBeInTheDocument();
  });

  const deleteButtons = screen.getAllByRole('button', { name: /^Delete$/i });
  fireEvent.click(deleteButtons[0]);

  const dialog = screen.getByRole('dialog', { name: /Delete Player/i });
  expect(dialog).toBeInTheDocument();
  expect(screen.getByText(/Confirm Removal/i)).toBeInTheDocument();

  // Cancel closes the modal without deleting
  fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(deleteDoc).not.toHaveBeenCalled();

  // Confirm deletes the player and closes the modal
  fireEvent.click(screen.getAllByRole('button', { name: /^Delete$/i })[0]);
  fireEvent.click(screen.getByRole('button', { name: /Delete player/i }));

  await waitFor(() => {
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  expect(deleteDoc).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('Usman')).not.toBeInTheDocument();
  expect(screen.getByText('2 players')).toBeInTheDocument();
});

test('downloads filtered players PDF according to active filters', async () => {
  render(<AdminDashboardPage />);

  await waitFor(() => {
    expect(screen.getByText('Usman')).toBeInTheDocument();
  });

  fireEvent.change(screen.getByLabelText(/Kit Size/i), {
    target: { value: 'L' },
  });
  fireEvent.change(screen.getByLabelText(/Playing Role/i), {
    target: { value: 'All-Rounder' },
  });

  fireEvent.click(screen.getByRole('button', { name: /Download PDF/i }));

  await waitFor(() => {
    expect(downloadPlayersPdf).toHaveBeenCalledTimes(1);
  });
  const [exportedPlayers, exportOptions] = downloadPlayersPdf.mock.calls[0];
  expect(exportedPlayers).toHaveLength(1);
  expect(exportedPlayers[0].fullName).toBe('Hamza Khan');
  expect(exportOptions).toEqual({
    search: '',
    filters: { uniformSize: 'L', playingRole: 'All-Rounder' },
  });
});
