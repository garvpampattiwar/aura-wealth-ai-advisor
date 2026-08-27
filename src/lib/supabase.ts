import { createClient } from '@supabase/supabase-js';

let supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
let supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (typeof window !== 'undefined') {
  if (!supabaseUrl || supabaseUrl.includes('your-project-id')) {
    supabaseUrl = localStorage.getItem('supabaseUrl') || '';
  }
  if (!supabaseKey || supabaseKey.includes('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9')) {
    supabaseKey = localStorage.getItem('supabaseKey') || '';
  }
}

export const isMockMode = !supabaseUrl || 
  supabaseUrl.includes('your-project-id') || 
  supabaseUrl.includes('mock') || 
  supabaseUrl.includes('localhost') ||
  !supabaseKey ||
  supabaseKey.includes('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9');

// Mock client implementation for offline/demo/localhost execution
class MockSupabaseClient {
  auth = {
    getSession: async () => {
      if (typeof window === 'undefined') return { data: { session: null }, error: null };
      const sessionStr = localStorage.getItem('aura_mock_session');
      if (sessionStr) {
        try {
          const session = JSON.parse(sessionStr);
          return { data: { session }, error: null };
        } catch {
          return { data: { session: null }, error: null };
        }
      }
      return { data: { session: null }, error: null };
    },
    
    signInWithPassword: async ({ email, password }: any) => {
      if (typeof window === 'undefined') return { data: { session: null, user: null }, error: new Error('Window undefined') };
      
      const user = {
        id: 'mock-user-id',
        email,
        user_metadata: { full_name: email.split('@')[0] }
      };
      const session = {
        access_token: 'mock-token',
        user
      };
      
      localStorage.setItem('aura_mock_session', JSON.stringify(session));
      return { data: { session, user }, error: null };
    },

    signUp: async ({ email, password, options }: any) => {
      if (typeof window === 'undefined') return { data: { session: null, user: null }, error: new Error('Window undefined') };
      
      const fullName = options?.data?.full_name || email.split('@')[0];
      const user = {
        id: 'mock-user-id',
        email,
        user_metadata: { full_name: fullName }
      };
      const session = {
        access_token: 'mock-token',
        user
      };
      
      localStorage.setItem('aura_mock_session', JSON.stringify(session));
      return { data: { session, user }, error: null };
    },

    signOut: async () => {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('aura_mock_session');
      }
      return { error: null };
    },

    signInWithOAuth: async ({ provider, options }: any) => {
      if (typeof window === 'undefined') return { data: { session: null, user: null }, error: new Error('Window undefined') };
      
      const email = `${provider}@mock.aura.wealth`;
      const user = {
        id: 'mock-user-id',
        email,
        user_metadata: { full_name: `Mock ${provider.charAt(0).toUpperCase() + provider.slice(1)} User` }
      };
      const session = {
        access_token: 'mock-token',
        user
      };
      
      localStorage.setItem('aura_mock_session', JSON.stringify(session));
      
      if (options?.redirectTo) {
        window.location.href = options.redirectTo;
      }
      return { data: { session, user }, error: null };
    },

    resetPasswordForEmail: async (email: string, options?: any) => {
      return { error: null };
    }
  };

  from(table: string) {
    return {
      select: (columns: string) => {
        return {
          eq: (col: string, val: any) => {
            return {
              maybeSingle: async () => {
                if (typeof window === 'undefined') return { data: null, error: null };
                const profileStr = localStorage.getItem('aura_mock_profile');
                if (profileStr) {
                  try {
                    return { data: JSON.parse(profileStr), error: null };
                  } catch {
                    return { data: null, error: null };
                  }
                }
                return { data: null, error: null };
              },
              single: async () => {
                if (typeof window === 'undefined') return { data: null, error: new Error('No data') };
                const profileStr = localStorage.getItem('aura_mock_profile');
                if (profileStr) {
                  try {
                    return { data: JSON.parse(profileStr), error: null };
                  } catch {
                    return { data: null, error: new Error('No data') };
                  }
                }
                return { data: null, error: new Error('No data') };
              }
            };
          }
        };
      },
      update: (values: any) => {
        return {
          eq: (col: string, val: any) => {
            if (typeof window !== 'undefined') {
              const existingStr = localStorage.getItem('aura_mock_profile');
              let existing = {};
              if (existingStr) {
                try {
                  existing = JSON.parse(existingStr);
                } catch {}
              }
              const merged = { ...existing, ...values };
              localStorage.setItem('aura_mock_profile', JSON.stringify(merged));
            }
            return Promise.resolve({ data: values, error: null });
          }
        };
      },
      insert: (values: any) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('aura_mock_profile', JSON.stringify(values));
        }
        return Promise.resolve({ data: values, error: null });
      }
    };
  }
}

export const supabase = supabaseUrl && supabaseKey
  ? (isMockMode ? (new MockSupabaseClient() as any) : createClient(supabaseUrl, supabaseKey))
  : null;

export function getSupabaseConfig() {
  return {
    url: supabaseUrl,
    key: supabaseKey,
    isConfigured: !!(supabaseUrl && supabaseKey)
  };
}

export function saveSupabaseConfig(url: string, key: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('supabaseUrl', url);
    localStorage.setItem('supabaseKey', key);
    window.location.reload();
  }
}

export function clearSupabaseConfig() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('supabaseUrl');
    localStorage.removeItem('supabaseKey');
    window.location.reload();
  }
}
