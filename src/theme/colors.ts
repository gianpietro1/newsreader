export type Colors = {
  background: string;        // page / screen background
  surface: string;           // cards, sheets
  surfaceSecondary: string;  // search bar pill, nested inputs
  border: string;            // borders, dividers
  text: string;              // primary text
  textSecondary: string;     // body copy, sub-headings
  textMuted: string;         // timestamps, captions
  textFaint: string;         // placeholders, watermarks, inactive icons
  accent: string;            // links, active buttons
  accentText: string;        // text rendered on accent backgrounds
  imagePlaceholder: string;  // article hero placeholder fill
};

export const lightColors: Colors = {
  background: '#f4f6f9',
  surface: '#ffffff',
  surfaceSecondary: '#f2f4f7',
  border: '#e5e7eb',
  text: '#0f1923',
  textSecondary: '#374151',
  textMuted: '#6b7280',
  textFaint: '#9aa5b4',
  accent: '#0066cc',
  accentText: '#ffffff',
  imagePlaceholder: '#e8edf2',
};

export const darkColors: Colors = {
  background: '#0f1923',
  surface: '#1a2535',
  surfaceSecondary: '#1e2d3d',
  border: '#2d3f52',
  text: '#f0f4f8',
  textSecondary: '#cbd5e1',
  textMuted: '#94a3b8',
  textFaint: '#64748b',
  accent: '#4d9fe0',
  accentText: '#ffffff',
  imagePlaceholder: '#1e2d3d',
};
