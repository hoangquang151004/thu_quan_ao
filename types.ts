export interface Product {
  id: string;
  name: string;
  price: string;
  image: string;
  category: string;
}

export interface GenerationState {
  isLoading: boolean;
  generatedImage: string | null;
  error: string | null;
}

// Extend Window interface for AI Studio helpers
declare global {
  // Define AIStudio interface to match the environment's expectation.
  // We do not redeclare window.aistudio here to avoid "Subsequent property declarations" conflict.
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}