
export interface EnhancedImage {
  id: string;
  originalUrl: string;
  enhancedUrl: string;
  prompt: string;
  timestamp: number;
  preset: string;
}

export enum EnhancementPreset {
  SHARPEN = 'Sharpen & Clarify',
  RELIGHT = 'Studio Lighting',
  MODERN = 'Modern Aesthetic',
  VIBRANT = 'Vibrant Colors',
  CUSTOM = 'Custom Request'
}

export interface ProcessingState {
  isProcessing: boolean;
  message: string;
}
