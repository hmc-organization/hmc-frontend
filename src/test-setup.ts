// Fix global pour ThemeService (évite l'erreur matchMedia dans TOUS les tests)
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});

// Fix global pour Spartan-ng / UI elements (évite l'erreur ResizeObserver is not defined)
global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};