import '@testing-library/jest-dom/vitest';

// Neue Chrome-Versionen geben hier ein Promise zurück. Ein Effekt darf das nicht weiterreichen.
window.scrollTo = (() => Promise.resolve()) as unknown as typeof window.scrollTo;

// Never contact the configured project during tests.
vi.stubEnv('VITE_SUPABASE_URL', '');
vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '');
