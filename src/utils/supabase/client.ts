import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';
import { createClient as createBrowserClient } from '@supabase/supabase-js';

const supabaseUrl = `https://${projectId}.supabase.co`;

export const supabase = createBrowserClient(supabaseUrl, publicAnonKey);

export type UserRole = 'user' | 'rider' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  phone?: string;
  created_at: string;
}
