import { Injectable, signal, inject } from '@angular/core';
import { User } from '@supabase/supabase-js';
import { Router } from '@angular/router';
import { supabase } from '../supabase.client';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // Use the singleton client to avoid "Multiple GoTrueClient" warnings
  private supabase = supabase;
  private router = inject(Router);
  
  // Reactive State
  currentUser = signal<User | null>(null);
  profile = signal<any>(null);
  
  // Initialization Gate: Components wait for this before fetching data
  initialized = signal(false);
  private initPromise: Promise<void>;

  constructor() {
    this.initPromise = this.setupAuth();
  }

  /**
   * Helper: Components await this to guarantee Auth is ready.
   */
  async ensureSessionRestored() {
    await this.initPromise;
  }

  /**
   * Orchestrates the startup sequence to prevent race conditions.
   */
  private async setupAuth() {
    try {
      // 1. Check Local Storage first
      const { data } = await this.supabase.auth.getSession();
      const sessionUser = data.session?.user ?? null;
      
      this.currentUser.set(sessionUser);

      if (sessionUser) {
        await this.fetchProfile(sessionUser.id);
      }
    } catch (err) {
      console.error('Auth Recovery Error:', err);
    } finally {
      // 2. Mark initialization as complete (Green Light for UI)
      this.initialized.set(true);
    }

    // 3. Listen for future events (Login, Logout)
    this.supabase.auth.onAuthStateChange(async (event, session) => {
      // Ignore events during initialization phase to prevent double-fetching
      if (event === 'INITIAL_SESSION' || (event === 'SIGNED_IN' && !this.initialized())) return;

      const user = session?.user ?? null;
      
      // Only refresh if the user actually changed
      if (user?.id !== this.currentUser()?.id || event === 'SIGNED_OUT') {
        this.currentUser.set(user);
        
        if (user) {
          await this.fetchProfile(user.id);
        } else {
          this.profile.set(null);
        }
      }
    });
  }

  // --- ACTIONS ---

  async signUp(email: string, password: string, username: string) {
    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
      options: { data: { username } } // Metadata for DB trigger
    });
    if (error) throw error;
    return data;
  }

  async signInWithPassword(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password
    });
    if (error) throw error;
    
    // Explicitly fetch profile after sign-in to ensure UI updates immediately
    await this.fetchProfile(data.user.id);
  }

  async signOut() {
    await this.supabase.auth.signOut();
    // Clear state immediately
    this.currentUser.set(null);
    this.profile.set(null);
    this.router.navigate(['/']);
  }

  /**
   * Updates the user's profile row in the database.
   */
  async updateProfile(updates: { username?: string; display_name?: string; bio?: string; avatar_url?: string }) {
    const user = this.currentUser();
    if (!user) throw new Error('No user logged in');

    const { error } = await this.supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);

    if (error) throw error;

    // Refresh local state to reflect changes
    await this.fetchProfile(user.id);
  }

  // --- HELPERS ---

  private async fetchProfile(userId: string) {
    const { data, error } = await this.supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    // If profile is missing (PGRST116), the DB trigger might have failed.
    // In a real app, you might try to insert one here as a fallback.
    if (error) {
        console.warn('Profile fetch warning:', error.message);
    }

    if (data) {
      this.profile.set(data);
    }
  }
}