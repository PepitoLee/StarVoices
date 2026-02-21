export interface Pack {
  id: string;
  title: string;
  description: string | null;
  cover_url: string | null;
  category: string;
  audio_count: number;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
}

export interface Audio {
  id: string;
  pack_id: string;
  title: string;
  description: string | null;
  audio_url: string;
  cover_url: string | null;
  duration_seconds: number;
  tags: string[];
  sort_order: number;
  is_preview: boolean;
  created_at: string;
  pack?: Pack;
}

export interface UserAccess {
  id: string;
  email: string;
  hotmart_transaction_id: string | null;
  buyer_name: string | null;
  granted_at: string;
  expires_at: string | null;
  is_active: boolean;
}

export interface Favorite {
  id: string;
  user_id: string;
  audio_id: string;
  created_at: string;
  audio?: Audio;
}

export interface ListenProgress {
  id: string;
  user_id: string;
  audio_id: string;
  progress_seconds: number;
  completed: boolean;
  updated_at: string;
}

export type PackCategory =
  | 'comunicacion'
  | 'tecnologia'
  | 'emocional'
  | 'educacion'
  | 'relaciones'
  | 'bienestar';

export const PACK_CATEGORIES: { value: PackCategory; label: string }[] = [
  { value: 'comunicacion', label: 'Comunicacion' },
  { value: 'tecnologia', label: 'Tecnologia' },
  { value: 'emocional', label: 'Emocional' },
  { value: 'educacion', label: 'Educacion' },
  { value: 'relaciones', label: 'Relaciones' },
  { value: 'bienestar', label: 'Bienestar' },
];
