export {};

declare global {
  interface Window {
    __sliderEvents?: string[];
    __messages?: Array<{ from: string; text: string }>;
    __marker?: string;
  }
}
