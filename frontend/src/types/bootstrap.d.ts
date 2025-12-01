export {};

declare global {
  interface Window {
    bootstrap: {
      Modal: {
        new (el: HTMLElement): {
          show: () => void;
          hide: () => void;
        };
        getInstance: (el: HTMLElement) => {
          show: () => void;
          hide: () => void;
        } | null;
      };
    };
  }
}
