import { Injectable } from '@angular/core';
import { supabase } from '../supabase.client';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  private supabase = supabase;

  /**
   * Optimized National Search
   */
  async searchMenuItems(term: any) {
    const safeTerm = term ? String(term) : '';

    const { data, error } = await this.supabase
      .rpc('search_menu_items_rpc', { 
        search_term: safeTerm
      })
      .select('*, cafes(name)');

    if (error) throw error;
    return data;
  }

  // --- NEW METHOD ADDED HERE ---
  async searchUsers(term: any) {
    const safeTerm = term ? String(term) : '';
    
    // Search both username and display_name using an OR filter
    const { data, error } = await this.supabase
      .from('profiles')
      .select('*')
      .or(`username.ilike.%${safeTerm}%,display_name.ilike.%${safeTerm}%`)
      .limit(20);

    if (error) throw error;
    return data;
  }
  // -----------------------------

  async getTrendingItems() {
    const { data, error } = await this.supabase
      .from('menu_items')
      .select('*, cafes ( name )')
      .eq('is_trending', true)
      .limit(4);
    if (error) throw error;
    return data;
  }

  async getCafeDetails(id: number) {
    const { data, error } = await this.supabase
      .from('cafes')
      .select('*, menu_items (*)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  }

  // --- NEW METHOD ADDED HERE ---
  async getItemDetails(id: number) {
    const { data, error } = await this.supabase
      .from('menu_items')
      .select(`
        *,
        cafes ( id, name ),
        reviews (
          *,
          profiles ( username, display_name, avatar_url )
        )
      `)
      .eq('id', id)
      .single();
      
    if (error) throw error;
    
    // Sort reviews by newest first
    if (data && data.reviews) {
      data.reviews.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    
    return data;
  }
  // -----------------------------

  async getUserProfile(username: string) {
    const { data: profile, error } = await this.supabase
      .from('profiles')
      .select(`
        *,
        fav1:menu_items!fav_1_id ( id, name, image_url, cafes (name) ),
        fav2:menu_items!fav_2_id ( id, name, image_url, cafes (name) ),
        fav3:menu_items!fav_3_id ( id, name, image_url, cafes (name) )
      `)
      .eq('username', username)
      .single();
      
    if (error) throw error;

    const { data: reviews, error: reviewError } = await this.supabase
      .from('reviews')
      .select('*, locations(city), menu_items (name, image_url, cafes(name))')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });
    
    if (reviewError) throw reviewError;
    return { profile, reviews };
  }
  
  async uploadAvatar(file: File): Promise<string> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.floor(Math.random() * 1000)}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await this.supabase.storage
      .from('avatars')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data } = this.supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async uploadReviewPhoto(file: File): Promise<string | null> {
    if (!file) return null;
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await this.supabase.storage
      .from('reviews')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data } = this.supabase.storage
      .from('reviews')
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async createReview(review: any) {
    const { error } = await this.supabase
      .from('reviews')
      .insert(review);
    if (error) throw error;
  }

    async getRecentReviews(limit: number = 10) {
    const { data, error } = await this.supabase
      .from('reviews')
      .select(`
        id,
        rating,
        caption,
        created_at,
        item_id,
        price,
        image_url,
        menu_items (
          name,
          image_url,
          cafes (
            name
          )
        ),
        profiles (
          username,
          avatar_url
        )
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching recent reviews:', error);
      throw error;
    }
    return data;
  }
}