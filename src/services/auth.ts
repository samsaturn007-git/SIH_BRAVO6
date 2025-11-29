import { User, UserCredentials } from '../types/user';
import { supabase, setRememberMe } from '../lib/supabase';

export const authService = {
  async signup(email: string, password: string, name: string): Promise<User> {
    try {
      // Sign up with Supabase
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: name,
          },
          emailRedirectTo: `${window.location.origin}/dashboard`
        }
      });

      if (error) throw error;
      if (!data.user) throw new Error('Failed to create user');

      // Check if email confirmation is required
      if (data.user && !data.session) {
        throw new Error('Please check your email to confirm your account');
      }

      const user: User = {
        id: data.user.id,
        email: data.user.email!,
        displayName: name,
        preferences: { notifications: true },
        createdAt: new Date(data.user.created_at)
      };

      return user;
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    }
  },

  async updateUser(userId: string, data: Partial<User>): Promise<User> {
    try {
      // Update user metadata in Supabase
      const { data: updatedData, error } = await supabase.auth.updateUser({
        data: {
          display_name: data.displayName,
          preferences: data.preferences
        }
      });

      if (error) throw error;
      if (!updatedData.user) throw new Error('Failed to update user');

      const currentUser = await this.getCurrentUser();
      if (!currentUser) {
        throw new Error('No user found');
      }

      const updatedUser: User = {
        ...currentUser,
        ...data,
      };
      
      return updatedUser;
    } catch (error) {
      console.error('Update user error:', error);
      throw error;
    }
  },

  async signInWithGoogle(rememberMe: boolean = false): Promise<void> {
    try {
      // Set the remember me preference BEFORE login
      setRememberMe(rememberMe);

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error) throw error;
      // The actual sign-in happens via redirect, so we don't return a user here
    } catch (error) {
      console.error('Google sign-in error:', error);
      throw error;
    }
  },

  async login({ email, password }: UserCredentials, rememberMe: boolean = false): Promise<User> {
    try {
      // Set the remember me preference BEFORE login
      setRememberMe(rememberMe);

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // Provide user-friendly error messages
        if (error.message.includes('Email not confirmed')) {
          throw new Error('Please confirm your email address before logging in. Check your inbox for the confirmation link.');
        }
        throw error;
      }
      if (!data.user) throw new Error('Login failed');

      const user: User = {
        id: data.user.id,
        email: data.user.email!,
        displayName: data.user.user_metadata?.display_name || email.split('@')[0],
        preferences: data.user.user_metadata?.preferences || { notifications: true },
        createdAt: new Date(data.user.created_at)
      };

      return user;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error || !user) return null;

      // Handle both email/password and OAuth users
      const displayName = 
        user.user_metadata?.display_name || 
        user.user_metadata?.full_name || 
        user.user_metadata?.name ||
        user.email?.split('@')[0] || 
        'User';

      return {
        id: user.id,
        email: user.email!,
        displayName: displayName,
        preferences: user.user_metadata?.preferences || { notifications: true },
        createdAt: new Date(user.created_at)
      };
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  },

  async signOut(): Promise<void> {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      // Clear remember me preference
      localStorage.removeItem('urbanx-remember-me');
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  },

  // Listen to auth state changes
  onAuthStateChange(callback: (user: User | null) => void) {
    return supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        // Handle both email/password and OAuth users
        const displayName = 
          session.user.user_metadata?.display_name || 
          session.user.user_metadata?.full_name || 
          session.user.user_metadata?.name ||
          session.user.email?.split('@')[0] || 
          'User';

        const user: User = {
          id: session.user.id,
          email: session.user.email!,
          displayName: displayName,
          preferences: session.user.user_metadata?.preferences || { notifications: true },
          createdAt: new Date(session.user.created_at)
        };
        callback(user);
      } else {
        callback(null);
      }
    });
  }
};