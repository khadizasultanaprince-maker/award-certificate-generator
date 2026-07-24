export type SketchStyle = 'pencil' | 'charcoal' | 'lineart' | 'crosshatch' | 'ink' | 'sepia' | 'original';
export type BengaliFontStyle = 'kalpurush' | 'classic-serif' | 'modern-sans';
export type TemplateStyle = 'classical' | 'modern' | 'minimalist';
export type PaperTexture = 'parchment' | 'offwhite' | 'grain' | 'smooth';

export interface WinnerData {
  id?: string;
  name: string;
  className: string;
  roll: string;
  groupOrSubject: string;
  position: string;
  eventName: string;
  institutionName: string;
  institutionMotto: string;
  institutionLogoImg?: string;
  congratulationNote: string;
  presidentName: string;
  presidentSignatureImg?: string;
  principalName: string;
  principalSignatureImg?: string;
  sketchStyle: SketchStyle;
  sketchIntensity?: number;
  sketchBrightness?: number;
  sketchContrast?: number;
  fontStyle?: BengaliFontStyle;
  templateStyle?: TemplateStyle;
  paperTexture?: PaperTexture;
  originalImage: string;
  sketchImage?: string;
  renderedCardDataUrl?: string;
  createdAt?: string;
  likes?: number;
}

export interface SketchOption {
  id: SketchStyle;
  name: string;
  description: string;
  icon: string;
}
