function escapeCsvCell(value) {
  let cell = value == null ? '' : String(value);

  // Protect against CSV formula injection in Excel/Sheets
  if (/^[=+\-@]/.test(cell) || cell.startsWith('\t') || cell.startsWith('\r')) {
    cell = `'${cell}`;
  }

  if (/[",\n\r]/.test(cell)) {
    cell = `"${cell.replace(/"/g, '""')}"`;
  }

  return cell;
}

export function playersToCsv(players) {
  const headers = [
    'Full Name',
    'Father Name',
    'CNIC',
    'Date of Birth',
    'Email',
    'Phone',
    'City',
    'Address',
    'Playing Role',
    'Batting Style',
    'Bowling Style',
    'Years of Experience',
    'Shirt Number',
    'Uniform Size',
    'Current Club',
    'Registered At',
  ];

  const rows = players.map((player) => [
    player.fullName,
    player.fatherName,
    player.cnic || '',
    player.dateOfBirth || '',
    player.email,
    player.phone,
    player.city || '',
    player.address,
    player.playingRole || '',
    player.battingStyle || '',
    player.bowlingStyle || '',
    player.yearsOfExperience || '',
    player.shirtNumber || '',
    player.uniformSize || '',
    player.currentClub || '',
    player.createdAt
      ? new Date(player.createdAt).toISOString()
      : '',
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');
}

export function downloadCsv(filename, csvText) {
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
