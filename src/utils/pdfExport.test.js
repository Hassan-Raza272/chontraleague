const mockSave = jest.fn();
const mockText = jest.fn();
const mockRect = jest.fn();
const mockCircle = jest.fn();
const mockAddImage = jest.fn();
const mockSetFillColor = jest.fn();
const mockSetDrawColor = jest.fn();
const mockSetLineWidth = jest.fn();
const mockSetTextColor = jest.fn();
const mockSetFont = jest.fn();
const mockSetFontSize = jest.fn();
const mockAutoTable = jest.fn();

jest.mock('../lib/cloudinary', () => ({
  cloudinaryImageUrl: (path) => (path ? `https://example.com/${path}` : ''),
}));

jest.mock('jspdf', () => ({
  jsPDF: function MockJsPDF() {
    return {
      internal: {
        pageSize: {
          getWidth: () => 842,
          getHeight: () => 595,
        },
      },
      setFillColor: mockSetFillColor,
      setDrawColor: mockSetDrawColor,
      setLineWidth: mockSetLineWidth,
      rect: mockRect,
      circle: mockCircle,
      addImage: mockAddImage,
      setTextColor: mockSetTextColor,
      setFont: mockSetFont,
      setFontSize: mockSetFontSize,
      text: mockText,
      save: mockSave,
    };
  },
}));

jest.mock('jspdf-autotable', () => ({
  __esModule: true,
  default: (...args) => mockAutoTable(...args),
}));

import {
  buildPdfFilename,
  buildPdfFilterSummary,
  calculateAge,
  downloadPlayersPdf,
} from './pdfExport';

beforeEach(() => {
  jest.clearAllMocks();
});

test('calculateAge computes accurate age from YYYY-MM-DD and handles invalid dates', () => {
  const ref = new Date(2026, 11, 7); // 2026-12-07
  expect(calculateAge('2001-05-14', ref)).toBe('25');
  expect(calculateAge('2001-12-20', ref)).toBe('24');
  expect(calculateAge('', ref)).toBe('—');
  expect(calculateAge('2099-01-01', ref)).toBe('—');
});

test('builds filter summary and filename from active filters', () => {
  expect(buildPdfFilterSummary()).toBe('All registered players');
  expect(
    buildPdfFilterSummary({
      search: 'Ali',
      filters: { uniformSize: 'L', playingRole: 'All-Rounder' },
    })
  ).toBe('Kit Size: L  |  Playing Role: All-Rounder  |  Search: "Ali"');

  expect(
    buildPdfFilename(
      {
        search: 'Chountra',
        filters: { uniformSize: '4XL', playingRole: 'Bowler' },
      },
      '2026-12-07'
    )
  ).toBe('csl-s1-players-4xl-bowler-chountra-2026-12-07.pdf');
});

test('downloadPlayersPdf places Photo before Full Name, omits Father Name/CNIC/Email, and shows Age', async () => {
  const origImage = global.Image;
  const origCreateElement = document.createElement.bind(document);

  // Mock Image + Canvas in JSDOM to exercise rounded PNG generation
  global.Image = class MockImage {
    set src(value) {
      this._src = value;
      this.naturalWidth = 128;
      this.naturalHeight = 128;
      setTimeout(() => {
        if (typeof this.onload === 'function') this.onload();
      }, 0);
    }
  };

  const createSpy = jest
    .spyOn(document, 'createElement')
    .mockImplementation((tagName) => {
      if (tagName === 'canvas') {
        return {
          width: 128,
          height: 128,
          getContext: () => ({
            save: jest.fn(),
            beginPath: jest.fn(),
            arc: jest.fn(),
            closePath: jest.fn(),
            clip: jest.fn(),
            fillRect: jest.fn(),
            drawImage: jest.fn(),
            restore: jest.fn(),
            stroke: jest.fn(),
          }),
          toDataURL: () => 'data:image/png;base64,ROUNDED_AVATAR',
        };
      }
      return origCreateElement(tagName);
    });

  try {
    const filename = await downloadPlayersPdf(
      [
        {
          fullName: 'Bilal Ahmed',
          fatherName: 'Tariq Mahmood',
          cnic: '3740511223344',
          dateOfBirth: '2000-03-11',
          phone: '03112223344',
          email: 'bilal@example.com',
          city: 'Rawalpindi',
          address: 'Saddar',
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
          fullName: 'Ali Raza',
          fatherName: 'Muhammad Tariq',
          cnic: '3740512345671',
          dateOfBirth: '2001-05-14',
          phone: '03001234567',
          email: 'ali@example.com',
          city: 'Rawalpindi',
          address: 'Main Bazaar',
          playingRole: 'All-Rounder',
          battingStyle: 'Right-Handed',
          bowlingStyle: 'Right-Arm Medium',
          yearsOfExperience: '3-5 years',
          shirtNumber: '18',
          uniformSize: 'L',
          currentClub: 'Chountra XI',
          photoPath: 'player-photos/ali.jpg',
        },
      ],
      { filters: { uniformSize: 'L', playingRole: '' }, search: '' }
    );

    expect(filename).toMatch(/^csl-s1-players-l-\d{4}-\d{2}-\d{2}\.pdf$/);
    expect(mockAutoTable).toHaveBeenCalledTimes(1);
    const tableConfig = mockAutoTable.mock.calls[0][1];
    const headers = tableConfig.head[0];
    const firstRow = tableConfig.body[0];
    const secondRow = tableConfig.body[1];

    expect(headers.indexOf('Photo')).toBe(headers.indexOf('Full Name') - 1);
    expect(headers).toContain('Age');
    expect(headers).not.toContain('Father Name');
    expect(headers).not.toContain('CNIC');
    expect(headers).not.toContain('Email');
    expect(headers).not.toContain('DOB');

    // PDF rows are reversed relative to the dashboard list
    expect(firstRow).toContain('Ali Raza');
    expect(firstRow).toContain('#18');
    expect(firstRow[headers.indexOf('Age')]).toBe(calculateAge('2001-05-14'));
    expect(secondRow).toContain('Bilal Ahmed');

    // League logo is rendered in the header before "Chountra Super League — Season 1"
    expect(mockAddImage).toHaveBeenCalledWith(
      'data:image/png;base64,ROUNDED_AVATAR',
      'PNG',
      24,
      12,
      40,
      40
    );
    expect(mockText).toHaveBeenCalledWith(
      'Chountra Super League — Season 1',
      76,
      26
    );

    // Simulate autoTable drawing the Photo cell
    tableConfig.didDrawCell({
      section: 'body',
      column: { index: headers.indexOf('Photo') },
      row: { index: 0 },
      cell: { x: 44, y: 100, width: 34, height: 32 },
    });

    expect(mockAddImage).toHaveBeenCalledWith(
      'data:image/png;base64,ROUNDED_AVATAR',
      'PNG',
      49,
      104,
      24,
      24
    );
    expect(mockSave).toHaveBeenCalledWith(filename);
  } finally {
    createSpy.mockRestore();
    global.Image = origImage;
  }
});
