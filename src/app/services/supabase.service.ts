import { Injectable } from '@angular/core';
import { supabase } from '../supabase.client';

export interface Cafe {
  id: number;
  name: string;
  description?: string | null;
  cover_image?: string | null;
  menu_items?: MenuItem[] | null;
}

export interface MenuItem {
  id: number;
  name: string;
  image_url: string | null;
  price?: number | string | null; 
  cafe_id?: number | null;
  cafes?: Partial<Cafe> | null;
  is_trending?: boolean | null;
  average_rating?: number | null;
  reviews?: Review[] | null;
}

export interface Profile {
  id: string;
  username: string;
  display_name?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  fav1?: Partial<MenuItem> | null;
  fav2?: Partial<MenuItem> | null;
  fav3?: Partial<MenuItem> | null;
  follower_count?: number | null;
  following_count?: number | null;
}

export interface Review {
  id: number;
  item_id: number;
  user_id: string;
  rating: number;
  caption?: string | null;
  price?: number | string | null; 
  image_url?: string | null;
  created_at: string;
  menu_items?: Partial<MenuItem> | null;
  profiles?: Partial<Profile> | null;
  locations?: { city: string } | null;
}

export interface ReviewInput {
  item_id: number;
  user_id: string;
  rating: number;
  caption?: string | null;
  price?: number | string | null; 
  image_url?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  private supabase = supabase;

  async searchMenuItems(term: string | null | undefined): Promise<MenuItem[]> {
    const safeTerm = term ? String(term) : '';

    const { data, error } = await this.supabase
      .from('menu_items')
      .select(`
        *,
        cafes!inner (
          id,
          name
        )
      `)
      .or(`name.ilike.%${safeTerm}%,cafes.name.ilike.%${safeTerm}%`);

    if (error) {
      console.error('Search error:', error);
      throw error;
    }

    return data as MenuItem[];
  }

  async searchUsers(term: string | null | undefined): Promise<Profile[]> {
    const safeTerm = term ? String(term) : '';
    
    // Search both username and display_name using an OR filter 
    const { data, error } = await this.supabase
      .from('profiles')
      .select('*')
      .or(`username.ilike.%${safeTerm}%,display_name.ilike.%${safeTerm}%`)
      .limit(20);

    if (error) throw error;
    return data as Profile[];
  }

  async getTrendingItems(): Promise<MenuItem[]> {
    const { data, error } = await this.supabase
      .from('menu_items')
      .select('*, cafes ( name )')
      .eq('is_trending', true)
      .limit(4);
    if (error) throw error;
    return data as MenuItem[];
  }

  async getCafeDetails(id: number): Promise<Cafe> {
    const { data, error } = await this.supabase
      .from('cafes')
      .select('*, menu_items (*)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data as Cafe;
  }

  async getItemDetails(id: number): Promise<MenuItem> {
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
      data.reviews.sort((a: Review, b: Review) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    
    return data as MenuItem;
  }

  async getUserProfile(username: string): Promise<{ profile: Profile; reviews: Review[] }> {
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
    return { 
      profile: profile as Profile, 
      reviews: reviews as Review[] 
    };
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

  async createReview(review: ReviewInput): Promise<void> {
    const insertPayload = {
      ...review,
      price: review.price ? Number(review.price) : null
    };

    const { error } = await this.supabase
      .from('reviews')
      .insert(insertPayload);
      
    if (error) throw error;
  }

  async deleteReview(reviewId: number): Promise<void> {
    const { error } = await this.supabase
      .from('reviews')
      .delete()
      .eq('id', reviewId);
    if (error) throw error;
  }

  async checkFollowStatus(followerId: string, followingId: string): Promise<boolean> {
    const { data, error } = await this.supabase
      .from('follows')
      .select('*')
      .eq('follower_id', followerId)
      .eq('following_id', followingId)
      .maybeSingle();
    if (error) throw error;
    return !!data;
  }

  async followUser(followerId: string, followingId: string): Promise<void> {
    const { error } = await this.supabase.from('follows').insert({
      follower_id: followerId,
      following_id: followingId
    });
    if (error) throw error;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    const { error } = await this.supabase.from('follows').delete()
      .eq('follower_id', followerId)
      .eq('following_id', followingId);
    if (error) throw error;
  }

  async searchFavorites(term: string): Promise<MenuItem[]> {
    const lowerTerm = term.toLowerCase();
    const words = lowerTerm.split(/\s+/).filter(w => w.length > 1);
    if (words.length === 0) return [];

    const firstWord = words[0];
    const lastWord = words[words.length - 1];

    const queries = [
      this.supabase.from('menu_items').select('id, name, image_url, cafes!inner(name)').ilike('name', `%${firstWord}%`).limit(20),
      this.supabase.from('menu_items').select('id, name, image_url, cafes!inner(name)').ilike('cafes.name', `%${firstWord}%`).limit(20)
    ];

    if (words.length > 1 && firstWord !== lastWord) {
      queries.push(this.supabase.from('menu_items').select('id, name, image_url, cafes!inner(name)').ilike('name', `%${lastWord}%`).limit(20));
      queries.push(this.supabase.from('menu_items').select('id, name, image_url, cafes!inner(name)').ilike('cafes.name', `%${lastWord}%`).limit(20));
    }

    const results = await Promise.all(queries);
    
    const uniqueMap = new Map<number, MenuItem>();
    results.forEach(res => {
      if (res.data) {
        (res.data as MenuItem[]).forEach(item => uniqueMap.set(item.id, item));
      }
    });

    const candidates = Array.from(uniqueMap.values()).map(item => {
      const cafeName = item.cafes?.name || '';
      const fullString = `${cafeName} ${item.name}`.toLowerCase();
      
      let score = 0;
      words.forEach(w => { if (fullString.includes(w)) score += 1; });
      if (fullString.includes(lowerTerm)) score += 5;
      
      return { item, score };
    });

    return candidates
      .filter(c => c.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(c => c.item)
      .slice(0, 10);
  }

  async getRecentReviews(limit: number = 5, offset: number = 0): Promise<Review[]> {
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
          price,      
          cafe_id,
          cafes (
            id,
            name
          )
        ),
        profiles (
          username,
          display_name,
          avatar_url
        )
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Supabase Query Error:', error);
      throw error;
    }
    return data as Review[];
  }

  async getFollowingReviews(userId: string, limit: number = 5, offset: number = 0): Promise<Review[]> {
    // Get IDs of followed
    const { data: follows, error: followError } = await this.supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', userId);

    if (followError) throw followError;

    if (!follows || follows.length === 0) {
      return [];
    }

    const followingIds = follows.map(f => f.following_id);

    // Fetch reviews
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
          price,      
          cafe_id,
          cafes (
            id,
            name
          )
        ),
        profiles (
          username,
          display_name,
          avatar_url
        )
      `)
      .in('user_id', followingIds)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Supabase Query Error:', error);
      throw error;
    }
    return data as Review[];
  }
}