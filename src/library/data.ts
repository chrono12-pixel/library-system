import type { Book, CoverTone, LibraryState, Loan, Member } from './types'
import { addDays, dateKey } from './utils'

export const STORAGE_KEY = 'folio-library-v1'

export const COVER_TONES: CoverTone[] = [
  'forest',
  'clay',
  'navy',
  'mustard',
  'plum',
  'teal',
  'rose',
  'sand',
  'ink',
  'olive',
]

export const DEFAULT_CATEGORIES = [
  'Fiction',
  'Mystery',
  'Science Fiction',
  'Fantasy',
  'History',
  'Memoir',
  'Biography',
  'Poetry',
  'Science',
  'Nature',
  "Children's",
  'Self improvement',
]

export const CATEGORY_COLORS = ['#2f6b57', '#cc6b45', '#40618a', '#d2a13f', '#7d5574', '#43818a']

export function createSeed(): LibraryState {
  const today = dateKey()
  const day = (offset: number) => addDays(today, offset)
  const cover = (tone: CoverTone): CoverTone => tone

  const books: Book[] = [
    {
      id: 'b1',
      title: 'The Midnight Library',
      author: 'Matt Haig',
      isbn: '9780525559474',
      category: 'Fiction',
      year: 2020,
      copiesTotal: 4,
      copiesAvailable: 3,
      shelf: 'F-HAI',
      cover: cover('forest'),
      description:
        'Between life and death is a library. Its shelves hold the lives Nora could have lived.',
      addedAt: day(-190),
    },
    {
      id: 'b2',
      title: 'The Thursday Murder Club',
      author: 'Richard Osman',
      isbn: '9781984880963',
      category: 'Mystery',
      year: 2020,
      copiesTotal: 3,
      copiesAvailable: 2,
      shelf: 'M-OSM',
      cover: cover('mustard'),
      description: 'Four friends in a quiet retirement village meet to solve cold cases. Then a real one arrives.',
      addedAt: day(-175),
    },
    {
      id: 'b3',
      title: 'Klara and the Sun',
      author: 'Kazuo Ishiguro',
      isbn: '9780593318171',
      category: 'Science Fiction',
      year: 2021,
      copiesTotal: 2,
      copiesAvailable: 1,
      shelf: 'SF-ISH',
      cover: cover('navy'),
      description: 'An artificial friend watches the world from a shop window and waits for the right person.',
      addedAt: day(-160),
    },
    {
      id: 'b4',
      title: 'The Vanishing Half',
      author: 'Brit Bennett',
      isbn: '9780525536291',
      category: 'Fiction',
      year: 2020,
      copiesTotal: 3,
      copiesAvailable: 2,
      shelf: 'F-BEN',
      cover: cover('clay'),
      description: 'Twin sisters grow up in a small southern town and choose two very different lives.',
      addedAt: day(-148),
    },
    {
      id: 'b5',
      title: 'Braiding Sweetgrass',
      author: 'Robin Wall Kimmerer',
      isbn: '9781571313560',
      category: 'Nature',
      year: 2013,
      copiesTotal: 2,
      copiesAvailable: 1,
      shelf: 'N-KIM',
      cover: cover('olive'),
      description: 'A botanist brings together Indigenous knowledge and scientific study of the living world.',
      addedAt: day(-130),
    },
    {
      id: 'b6',
      title: "The Boy, the Mole, the Fox and the Horse",
      author: 'Charlie Mackesy',
      isbn: '9780062976581',
      category: "Children's",
      year: 2019,
      copiesTotal: 3,
      copiesAvailable: 2,
      shelf: 'C-MAC',
      cover: cover('sand'),
      description: 'Four unlikely friends share a quiet journey and simple lessons about kindness.',
      addedAt: day(-118),
    },
    {
      id: 'b7',
      title: 'The House in the Cerulean Sea',
      author: 'TJ Klune',
      isbn: '9781250217288',
      category: 'Fantasy',
      year: 2020,
      copiesTotal: 4,
      copiesAvailable: 3,
      shelf: 'FN-KLU',
      cover: cover('teal'),
      description: 'A careful caseworker is sent to inspect an unusual orphanage and finds a new kind of home.',
      addedAt: day(-102),
    },
    {
      id: 'b8',
      title: 'Piranesi',
      author: 'Susanna Clarke',
      isbn: '9781635575637',
      category: 'Fantasy',
      year: 2020,
      copiesTotal: 2,
      copiesAvailable: 1,
      shelf: 'FN-CLA',
      cover: cover('plum'),
      description: 'A man lives in a house of endless halls and statues, where the sea brings strange clues.',
      addedAt: day(-94),
    },
    {
      id: 'b9',
      title: 'The Song of Achilles',
      author: 'Madeline Miller',
      isbn: '9780062060624',
      category: 'Fantasy',
      year: 2011,
      copiesTotal: 3,
      copiesAvailable: 1,
      shelf: 'FN-MIL',
      cover: cover('rose'),
      description: 'Patroclus and Achilles grow from boys to heroes as the Trojan War draws near.',
      addedAt: day(-85),
    },
    {
      id: 'b10',
      title: 'Atomic Habits',
      author: 'James Clear',
      isbn: '9780735211292',
      category: 'Self improvement',
      year: 2018,
      copiesTotal: 5,
      copiesAvailable: 3,
      shelf: 'S-CLE',
      cover: cover('ink'),
      description: 'A practical guide to building good habits and making small changes that last.',
      addedAt: day(-70),
    },
    {
      id: 'b11',
      title: 'Devotions',
      author: 'Mary Oliver',
      isbn: '9780399563249',
      category: 'Poetry',
      year: 2017,
      copiesTotal: 2,
      copiesAvailable: 2,
      shelf: 'P-OLI',
      cover: cover('forest'),
      description: 'A wide selection of poems that pay close attention to the natural world.',
      addedAt: day(-55),
    },
    {
      id: 'b12',
      title: 'Educated',
      author: 'Tara Westover',
      isbn: '9780399590504',
      category: 'Memoir',
      year: 2018,
      copiesTotal: 3,
      copiesAvailable: 2,
      shelf: 'B-WES',
      cover: cover('mustard'),
      description: 'A memoir about growing up apart from school and finding a way to a university.',
      addedAt: day(-47),
    },
    {
      id: 'b13',
      title: 'The Order of Time',
      author: 'Carlo Rovelli',
      isbn: '9780735216105',
      category: 'Science',
      year: 2018,
      copiesTotal: 2,
      copiesAvailable: 2,
      shelf: 'SC-ROV',
      cover: cover('navy'),
      description: 'A short tour through physics that asks what time really is.',
      addedAt: day(-33),
    },
    {
      id: 'b14',
      title: 'The House of Hidden Meanings',
      author: 'RuPaul',
      isbn: '9780063263908',
      category: 'Biography',
      year: 2024,
      copiesTotal: 3,
      copiesAvailable: 2,
      shelf: 'B-RU',
      cover: cover('clay'),
      description: 'A candid memoir about identity, creativity, and finding the courage to be yourself.',
      addedAt: day(-12),
    },
  ]

  const members: Member[] = [
    { id: 'm1', name: 'Maya Chen', email: 'maya.chen@example.com', phone: '(415) 555-0132', joinedAt: day(-420), status: 'active' },
    { id: 'm2', name: 'Daniel Okafor', email: 'daniel.okafor@example.com', phone: '(415) 555-0178', joinedAt: day(-360), status: 'active' },
    { id: 'm3', name: 'Sofia Ramirez', email: 'sofia.ramirez@example.com', phone: '(628) 555-0147', joinedAt: day(-310), status: 'active' },
    { id: 'm4', name: 'James Whitfield', email: 'james.whitfield@example.com', phone: '(510) 555-0120', joinedAt: day(-280), status: 'active' },
    { id: 'm5', name: 'Priya Nair', email: 'priya.nair@example.com', phone: '(415) 555-0194', joinedAt: day(-210), status: 'active' },
    { id: 'm6', name: 'Ethan Brooks', email: 'ethan.brooks@example.com', phone: '(650) 555-0166', joinedAt: day(-150), status: 'active' },
    { id: 'm7', name: 'Amara Johnson', email: 'amara.johnson@example.com', phone: '(415) 555-0111', joinedAt: day(-90), status: 'active' },
    { id: 'm8', name: 'Lucas Meyer', email: 'lucas.meyer@example.com', phone: '(628) 555-0189', joinedAt: day(-38), status: 'active' },
  ]

  const activeLoan = (
    id: string,
    bookId: string,
    memberId: string,
    borrowedOffset: number,
    dueOffset: number,
  ): Loan => ({
    id,
    bookId,
    memberId,
    borrowedAt: day(borrowedOffset),
    dueDate: day(dueOffset),
    returnedAt: null,
    renewals: 0,
  })

  const pastLoan = (
    id: string,
    bookId: string,
    memberId: string,
    borrowedOffset: number,
    dueOffset: number,
    returnedOffset: number,
    renewals = 0,
  ): Loan => ({
    id,
    bookId,
    memberId,
    borrowedAt: day(borrowedOffset),
    dueDate: day(dueOffset),
    returnedAt: day(returnedOffset),
    renewals,
  })

  const loans: Loan[] = [
    activeLoan('l1', 'b1', 'm1', -12, -3),
    activeLoan('l2', 'b2', 'm2', -13, 1),
    activeLoan('l3', 'b3', 'm3', -5, 9),
    activeLoan('l4', 'b4', 'm4', -20, -6),
    activeLoan('l5', 'b5', 'm5', -2, 12),
    activeLoan('l6', 'b6', 'm6', -14, 0),
    activeLoan('l7', 'b7', 'm7', -9, 5),
    activeLoan('l8', 'b8', 'm8', -7, 7),
    activeLoan('l9', 'b9', 'm1', -4, 10),
    activeLoan('l10', 'b9', 'm3', -6, 8),
    activeLoan('l11', 'b10', 'm2', -4, 10),
    activeLoan('l12', 'b10', 'm5', -16, -2),
    activeLoan('l13', 'b12', 'm6', -12, 2),
    activeLoan('l14', 'b14', 'm7', -3, 11),

    pastLoan('h1', 'b2', 'm3', -170, -156, -159),
    pastLoan('h2', 'b7', 'm1', -164, -150, -152),
    pastLoan('h3', 'b10', 'm4', -146, -132, -135),
    pastLoan('h4', 'b12', 'm2', -137, -123, -121),
    pastLoan('h5', 'b4', 'm5', -111, -97, -100),
    pastLoan('h6', 'b3', 'm6', -104, -90, -92),
    pastLoan('h7', 'b7', 'm3', -88, -74, -78),
    pastLoan('h8', 'b1', 'm7', -75, -61, -63),
    pastLoan('h9', 'b9', 'm8', -62, -48, -50),
    pastLoan('h10', 'b6', 'm1', -50, -36, -39),
    pastLoan('h11', 'b14', 'm2', -38, -24, -27),
    pastLoan('h12', 'b13', 'm4', -29, -15, -18, 1),
    pastLoan('h13', 'b5', 'm8', -21, -7, -9),
    pastLoan('h14', 'b10', 'm6', -20, -6, -5),
  ]

  return { books, members, loans }
}

export function loadLibrary(): LibraryState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LibraryState>
      if (Array.isArray(parsed.books) && Array.isArray(parsed.members) && Array.isArray(parsed.loans)) {
        return { books: parsed.books, members: parsed.members, loans: parsed.loans }
      }
    }
  } catch {
    // A bad or unavailable storage entry falls back to the sample library.
  }
  return createSeed()
}

export function saveLibrary(state: LibraryState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage can be unavailable in private frames. The app still works for this session.
  }
}
