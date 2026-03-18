import { Injectable, signal, inject } from '@angular/core';
import { User } from '@supabase/supabase-js';
import { Router } from '@angular/router';
import { supabase } from '../supabase.client';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private supabase = supabase;
  private router = inject(Router);
  
  currentUser = signal<User | null>(null);
  profile = signal<any>(null);
  
  // Tracks whether the initial session restoration has completed
  initialized = signal(false);
  private initPromise: Promise<void>;

  constructor() {
    this.initPromise = this.setupAuth();
  }

  private async setupAuth() {
    // Recover session from Local Storage
    try {
      const { data } = await this.supabase.auth.getSession();
      const sessionUser = data.session?.user ?? null;
      
      if (sessionUser) {
        await this.fetchProfile(sessionUser.id);
      }
      this.currentUser.set(sessionUser);
    } catch (err) {
      console.error('Auth Recovery Error:', err);
    } finally {
      this.initialized.set(true);
    }

    // Listen for future changes (login, logout, token refresh)
    this.supabase.auth.onAuthStateChange(async (event, session) => {
      // Ignore initial event to avoid double-fetching
      if (event === 'INITIAL_SESSION' || (event === 'SIGNED_IN' && !this.initialized())) return;

      const user = session?.user ?? null;
      if (user?.id !== this.currentUser()?.id || event === 'SIGNED_OUT') {
        if (user) {
          await this.fetchProfile(user.id);
        } else {
          this.profile.set(null);
        }
        this.currentUser.set(user);
      }
    });
  }

  // Ensures that the app waits for the initial session recovery before proceeding
  async ensureSessionRestored() {
    await this.initPromise;
  }

  // Sign in with email and password
  async signInWithPassword(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }

  // Sign up with email, password, and username
  async signUp(email: string, password: string, username: string) {
    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
      options: { data: { username } }
    });
    if (error) throw error;
    return data;
  }

  // Logs out the user and redirects to home
  async signOut() {
    await this.supabase.auth.signOut();
    this.router.navigate(['/']);
  }

  // Updates the user's profile information
  async updateProfile(updates: { 
    username?: string; 
    display_name?: string; 
    bio?: string; 
    avatar_url?: string;
    fav_1_id?: number | null;
    fav_2_id?: number | null;
    fav_3_id?: number | null;
  }) {
    const user = this.currentUser();
    if (!user) throw new Error('No user logged in');

    const { error } = await this.supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);

    if (error) throw error;
    
    // Refresh the local profile state after a successful update
    await this.fetchProfile(user.id);
  }

  // Fetches the user's profile and updates the signal
  private async fetchProfile(userId: string) {
    const { data } = await this.supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (data) this.profile.set(data);
  }

  // Sends the reset email to the user
  async resetPassword(email: string) {
    const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password`,
    });
    if (error) throw error;
  }

  // Updates the password 
  async updatePassword(password: string) {
    const { error } = await this.supabase.auth.updateUser({ password });
    if (error) throw error;
  }
}