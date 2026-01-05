import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type PermitType = 'yearly_adult' | 'yearly_youth' | 'daily_adult' | 'daily_youth';

export interface Permit {
  id: string;
  permit_type: PermitType;
  sequence_number: number;
  name: string;
  address: string;
  age: number;
  email: string;
  price: number;
  payment_status: 'pending' | 'paid' | 'failed';
  payment_id?: string;
  pdf_url?: string;
  created_at: string;
}

export interface Document {
  id: string;
  type: 'calendar' | 'rules';
  filename: string;
  url: string;
  uploaded_at: string;
}

export const PERMIT_PRICES = {
  yearly_adult: 25,
  yearly_youth: 15,
  daily_adult: 5,
  daily_youth: 3,
};

export const PERMIT_LABELS = {
  yearly_adult: 'Jaarvergunning volwassenen',
  yearly_youth: 'Jaarvergunning jeugd (t/m 17 jaar)',
  daily_adult: 'Dagvergunning volwassenen',
  daily_youth: 'Dagvergunning jeugd (t/m 17 jaar)',
};
