
export interface ImageState {
  original: string | null;
  modified: string | null;
  history: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface EditRequest {
  image: string;
  prompt: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  ERROR = 'ERROR'
}

export type View = 'editor' | 'chat';
