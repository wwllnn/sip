import { Component, OnInit, signal, inject, computed, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 
import { ActivatedRoute, RouterLink } from '@angular/router';

// Service & Client Imports
import { SupabaseService } from '../../services/supabase.service';
import { AuthService } from '../../services/auth.service';
import { supabase } from '../../supabase.client';
import { FallbackImageDirective } from '../../directives/fallback-image.directive';
import { FollowsModalComponent } from '../../components/follows-modal/follows.modal.component';
import { EditFavsModalComponent } from '../../components/edit-favs-modal/edit-favs-modal.component';
import { ReviewCardComponent } from '../../components/review-card/review-card.component';

interface FavoriteItem {
  id: number;
  name: string;
  image_url: string;
  cafes: { name: string };
}

interface Profile {
  id: string;
  username: string;
  display_name?: string; 
  bio: string;
  avatar_url: string;
  follower_count?: number;
  following_count?: number;
  fav1?: FavoriteItem;
  fav2?: FavoriteItem;
  fav3?: FavoriteItem;
}

interface Review {
  id: number;
  item_id: number;
  rating: number;
  caption: string;
  created_at: string;
  locations?: { city: string };
  user_id?: string;
  menu_items: {
    name: string;
    image_url: string;
    cafes: { name: string; }
  };
}

interface ProfileData {
  profile: Profile;
  reviews: Review[];
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, FallbackImageDirective, FollowsModalComponent, EditFavsModalComponent, ReviewCardComponent],
  template: `
    <div class="min-h-screen bg-[#FAF9F6] text-black font-sans selection:bg-[#FBCFE8] selection:text-black pb-24 notebook-paper relative">
      
      <!-- MODALS -->
      @if (followsModalType()) {
        <app-follows-modal 
          [type]="followsModalType()!" 
          [profileId]="userData()!.profile.id"
          (close)="followsModalType.set(null)"
        />
      }

      @if (showEditFavsModal()) {
        <app-edit-favs-modal
          [username]="userData()!.profile.username"
          [initialFavs]="currentFavs()"
          (close)="showEditFavsModal.set(false)"
          (saved)="onFavsSaved()"
        />
      }

      <!-- EDIT PROFILE MODAL -->
      @if (showEditProfileModal()) {
        <div class="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div class="absolute inset-0 bg-stone-900/60 backdrop-blur-sm transition-opacity" (click)="closeEditProfileModal()"></div>
          
          <div class="relative bg-white w-full max-w-md p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] border-4 border-black animate-slide-up max-h-[90vh] overflow-y-auto">
            <div class="text-center mb-8">
              <h2 class="text-3xl font-black uppercase tracking-tighter">Journal Entry</h2>
              <p class="text-stone-500 text-[10px] font-black uppercase tracking-widest mt-1">Update Curator Identity</p>
            </div>

            <form (ngSubmit)="saveProfileChanges()" class="flex flex-col gap-5">
              <div class="flex flex-col gap-2">
                <label class="text-[10px] font-black uppercase tracking-widest text-black">Public Name</label>
                <input type="text" [(ngModel)]="editForm.display_name" name="displayName" class="w-full bg-stone-50 border-2 border-black px-4 py-2.5 text-sm font-bold outline-none focus:bg-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              </div>

              <div class="flex flex-col gap-2">
                <div class="flex justify-between items-end">
                  <label class="text-[10px] font-black uppercase tracking-widest text-black">Bio Note</label>
                  <span class="text-[9px] font-black uppercase tracking-widest" [class.text-red-500]="editForm.bio.length >= 160">
                    {{ editForm.bio.length }}/160
                  </span>
                </div>
                <textarea 
                  [(ngModel)]="editForm.bio" 
                  name="bio" 
                  rows="3" 
                  maxlength="160"
                  class="w-full bg-stone-50 border-2 border-black px-4 py-2.5 text-sm font-bold outline-none focus:bg-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] resize-none"
                ></textarea>
              </div>

              <div class="flex flex-col gap-2">
                <label class="text-[10px] font-black uppercase tracking-widest text-black">Profile Picture</label>
                <div class="flex items-center gap-4 p-3 border-2 border-black bg-stone-50 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <img [src]="previewAvatarUrl() || editForm.avatar_url || 'https://ui-avatars.com/api/?name=' + userData()?.profile?.username" class="w-12 h-12 border-2 border-black object-cover bg-white">
                  <input type="file" (change)="onFileSelected($event)" accept="image/*" class="text-[9px] font-black uppercase cursor-pointer max-w-[150px] overflow-hidden">
                </div>
              </div>

              <div class="flex gap-4 mt-4">
                <button type="button" (click)="closeEditProfileModal()" class="flex-1 py-3 text-[10px] font-black uppercase tracking-widest border-2 border-black hover:bg-stone-100 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">Cancel</button>
                <button type="submit" [disabled]="loading()" class="flex-1 bg-black text-white py-3 text-[10px] font-black uppercase tracking-widest border-2 border-black hover:bg-stone-800 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <div class="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 pt-12 sm:pt-20">
        
        <!-- LOADING -->
        @if (loading() && !userData()) {
          <div class="h-[60vh] flex items-center justify-center">
            <div class="w-10 h-10 border-4 border-black border-t-transparent animate-spin"></div>
          </div>
        } 
        
        <!-- CONTENT -->
        @else if (userData(); as user) {
          <header class="mb-16 animate-fade-in-up px-2">
            <div class="flex flex-col lg:flex-row gap-6 lg:gap-10">
              
              <!-- Identity Card -->
              <div class="lg:w-3/5 bg-white p-6 sm:p-10 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] border-4 border-black flex flex-col justify-center relative rotate-[-0.5deg]">
                <div class="absolute top-0 left-0 w-full h-3 bg-black border-b-2 border-black"></div>
                
                <div class="flex items-start justify-between mb-6 mt-4">
                  <div class="flex items-center gap-6">
                    <div class="relative w-20 h-20 sm:w-28 sm:h-28 bg-stone-100 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden shrink-0 rotate-[1deg]">
                       <img 
                        [src]="user.profile.avatar_url || 'https://ui-avatars.com/api/?name=' + user.profile.username" 
                        class="w-full h-full object-cover"
                        [alt]="user.profile.username"
                        appFallback
                      >
                    </div>
                    <div>
                      <h1 class="text-3xl sm:text-5xl font-black uppercase tracking-tighter leading-[0.9]">
                        {{ user.profile.display_name || user.profile.username }}
                      </h1>
                      <p class="text-base font-bold text-stone-400 uppercase tracking-widest mt-1">
                        @{{ user.profile.username }}
                      </p>
                    </div>
                  </div>
                  
                  <!-- Action Button: Edit or Follow -->
                  @if (isOwnProfile()) {
                    <button (click)="openEditProfileModal()" class="text-[9px] font-black uppercase tracking-widest border-2 border-black px-2 py-1 shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all">Edit</button>
                  } @else if (auth.currentUser()) {
                    <button 
                      (click)="toggleFollow()" 
                      [disabled]="isFollowLoading()" 
                      class="text-[9px] font-black uppercase tracking-widest border-2 border-black px-3 py-1.5 shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
                      [class.bg-stone-200]="isFollowing()"
                      [class.text-black]="isFollowing()"
                      [class.bg-black]="!isFollowing()"
                      [class.text-white]="!isFollowing()"
                    >
                      {{ isFollowLoading() ? '...' : (isFollowing() ? 'Following' : 'Follow') }}
                    </button>
                  }
                </div>

                <div class="bg-[#FAF9F6] border-2 border-black p-4 mb-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <p class="text-black text-base sm:text-lg font-bold leading-relaxed italic">
                    "{{ user.profile.bio || 'Establishing archival notes in the national directory.' }}"
                  </p>
                </div>

                <div class="flex gap-6 sm:gap-10 border-t-2 border-black pt-6 flex-wrap">
                  <div class="flex flex-col cursor-pointer group/stat" (click)="openFollowsModal('followers')">
                    <span class="text-[9px] font-black uppercase tracking-widest text-stone-400 mb-0.5 group-hover/stat:text-black transition-colors">Followers</span>
                    <span class="text-3xl font-black group-hover/stat:text-stone-500 transition-colors">{{ user.profile.follower_count || 0 }}</span>
                  </div>
                  <div class="flex flex-col cursor-pointer group/stat" (click)="openFollowsModal('following')">
                    <span class="text-[9px] font-black uppercase tracking-widest text-stone-400 mb-0.5 group-hover/stat:text-black transition-colors">Following</span>
                    <span class="text-3xl font-black group-hover/stat:text-stone-500 transition-colors">{{ user.profile.following_count || 0 }}</span>
                  </div>
                  <div class="flex flex-col">
                    <span class="text-[9px] font-black uppercase tracking-widest text-stone-400 mb-0.5">Records</span>
                    <span class="text-3xl font-black">{{ user.reviews?.length || 0 }}</span>
                  </div>
                  <div class="flex flex-col hidden sm:flex">
                    <span class="text-[9px] font-black uppercase tracking-widest text-stone-400 mb-0.5">Registry</span>
                    <span class="text-3xl font-black uppercase">USA</span>
                  </div>
                </div>
              </div>

              <!-- Obsessions Sidebar -->
              <div class="lg:w-2/5 flex flex-col gap-5">
                <div class="bg-black text-white p-6 sm:p-8 border-4 border-black shadow-[6px_6px_0px_0px_rgba(15,23,42,0.1)] relative flex flex-col h-full rotate-[0.5deg]">
                  <div class="flex items-center justify-between mb-6 border-b border-white/20 pb-3">
                    <h3 class="text-2xl font-black uppercase tracking-tighter">Obsessions</h3>
                    @if (isOwnProfile()) {
                      <button (click)="showEditFavsModal.set(true)" class="text-[9px] font-black uppercase border-b border-white hover:text-stone-300 transition-colors tracking-widest">Update</button>
                    }
                  </div>

                  <div class="flex flex-col gap-3 flex-grow">
                    @if (user.profile.fav1 || user.profile.fav2 || user.profile.fav3) {
                      @for (fav of [user.profile.fav1, user.profile.fav2, user.profile.fav3]; track $index) {
                        @if (fav) {
                          <a [routerLink]="['/item', fav.id]" class="group bg-white text-black border-2 border-black p-2.5 shadow-[3px_3px_0px_0px_rgba(255,255,255,0.1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all flex items-center gap-3">
                             <div class="w-10 h-10 border-2 border-black bg-stone-100 shrink-0">
                                <img [src]="fav.image_url" appFallback class="w-full h-full object-cover">
                             </div>
                             <div class="flex flex-col leading-tight overflow-hidden">
                               <span class="font-black text-xs uppercase truncate group-hover:text-stone-500 transition-colors">{{ fav.name }}</span>
                               <span class="text-[8px] font-bold text-stone-400 uppercase tracking-widest truncate">{{ fav.cafes?.name }}</span>
                             </div>
                          </a>
                        }
                      }
                    } @else {
                      <div class="flex-grow flex items-center justify-center border-2 border-white/10 border-dashed">
                         <span class="font-black uppercase text-[9px] tracking-[0.2em] text-stone-600">Archive Void</span>
                      </div>
                    }
                  </div>
                </div>
              </div>
            </div>
          </header>

          <!-- TASTING RECORDS FEED -->
          <div class="mb-20 px-2 max-w-5xl mx-auto">
            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-4 border-black pb-4 mb-10 relative">
              <h2 class="text-3xl font-black uppercase tracking-tighter text-black">National Records</h2>
              
              <!-- Sort Controls -->
              <div class="flex items-center bg-white border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)] px-4 py-1.5 shrink-0">
                <span class="text-[9px] font-black uppercase tracking-widest text-stone-400 mr-3">Sort By:</span>
                <select 
                  [ngModel]="reviewSort()" 
                  (ngModelChange)="onSortChange($event)" 
                  class="text-[10px] font-black text-black bg-transparent outline-none cursor-pointer uppercase tracking-widest"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="highest_rated">Highest Rated</option>
                </select>
              </div>
            </div>

            <!-- GRID: 2 columns to match the home/item aesthetic utilizing ReviewCardComponent -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
              @for (review of sortedReviews(); track review.id) {
                <app-review-card 
                  [review]="review" 
                  [currentUserId]="auth.currentUser()?.id"
                  [showDelete]="true"
                  [showUserIdentity]="false"
                  (delete)="confirmDelete($event)"
                  [style.view-transition-name]="'review-' + review.id">
                </app-review-card>
              }
            </div>
            
            @if (!user.reviews || user.reviews?.length === 0) {
              <div class="py-20 text-center bg-white border-4 border-black border-dashed shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] max-w-2xl mx-auto">
                <span class="text-5xl block mb-4 leading-none uppercase font-black opacity-10">Registry Empty</span>
                <p class="text-lg text-black font-bold uppercase tracking-tight mb-6">No records found in this archive.</p>
                @if (isOwnProfile()) {
                  <button class="px-6 py-2.5 bg-black text-white text-[10px] font-black uppercase tracking-widest border-2 border-black hover:bg-[#FAF9F6] hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" routerLink="/">
                    Begin Curating
                  </button>
                }
              </div>
            }
          </div>
        }

        <!-- ERROR STATE -->
        @if (!loading() && !userData()) {
          <div class="h-[60vh] flex flex-col items-center justify-center text-center p-6">
            <h2 class="text-3xl font-black uppercase tracking-tighter mb-4">Void Entry</h2>
            <p class="text-stone-500 italic mb-8">The requested archive could not be located.</p>
            <a routerLink="/" class="px-6 py-2 bg-black text-white text-[9px] font-black uppercase tracking-widest border-2 border-black hover:bg-white hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">Return to Feed</a>
          </div>
        }

      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    
    .notebook-paper {
      background-color: #FAF9F6;
      background-image: 
        linear-gradient(90deg, transparent 79px, #fca5a5 79px, #fca5a5 81px, transparent 81px),
        repeating-linear-gradient(transparent, transparent 27px, #e2e8f0 27px, #e2e8f0 28px);
      background-size: 100% 100%, 100% 28px;
    }

    @keyframes fadeInUp { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
    .animate-fade-in-up { animation: fadeInUp 0.4s ease-out forwards; }
    @keyframes slideUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
    .animate-slide-up { animation: slideUp 0.3s ease-out forwards; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .animate-fade-in { animation: fadeIn 0.2s ease-out forwards; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfileComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private supabase = inject(SupabaseService);
  public auth = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  userData = signal<ProfileData | null>(null);
  loading = signal(true);
  
  // Follow State
  isFollowing = signal(false);
  isFollowLoading = signal(false);
  followsModalType = signal<'followers' | 'following' | null>(null);

  // Modal States
  showEditProfileModal = signal(false);
  showEditFavsModal = signal(false);
  
  // Edit Profile Form State
  editForm = { display_name: '', bio: '', avatar_url: '' };
  selectedFile: File | null = null;
  previewAvatarUrl = signal<string | null>(null);

  // Review Deletion State
  confirmDeleteId = signal<number | null>(null);

  // Sorting State
  reviewSort = signal<'newest' | 'oldest' | 'highest_rated'>('newest');

  // Computed Sorting Logic
  sortedReviews = computed(() => {
    const data = this.userData();
    if (!data || !data.reviews) return [];
    
    const reviews = [...data.reviews];
    const sort = this.reviewSort();

    if (sort === 'newest') {
      return reviews.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } else if (sort === 'oldest') {
      return reviews.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    } else if (sort === 'highest_rated') {
      return reviews.sort((a, b) => {
        if (b.rating === a.rating) {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return b.rating - a.rating;
      });
    }
    
    return reviews;
  });

  isOwnProfile = computed(() => {
    const currentUserId = this.auth.currentUser()?.id;
    const profileId = this.userData()?.profile?.id;
    return !!(currentUserId && profileId && currentUserId === profileId);
  });

  // Extract current favorites to pass to the modal
  currentFavs = computed(() => {
    const p = this.userData()?.profile;
    if (!p) return [];
    return [p.fav1, p.fav2, p.fav3].filter((f): f is FavoriteItem => !!f);
  });

  async ngOnInit() {
    await this.auth.ensureSessionRestored();
    this.route.paramMap.subscribe(async params => {
      const username = params.get('username');
      if (username && username !== 'null' && username !== 'undefined') {
        this.fetchData(username);
      } else {
        this.loading.set(false);
      }
    });
  }

  async fetchData(username: string) {
    this.loading.set(true);
    try {
      const result = await this.supabase.getUserProfile(username);
      
      // Pass the top-level user_id down into the individual reviews so our ReviewCard can check ownership
      const dataWithUserId = {
        ...result,
        reviews: result.reviews.map((r: any) => ({
          ...r,
          user_id: result.profile.id
        }))
      };
      
      this.userData.set(dataWithUserId as unknown as ProfileData);

      // Check if current logged-in user is following this profile
      const currentUser = this.auth.currentUser();
      const profileId = result.profile.id;
      
      if (currentUser && currentUser.id !== profileId) {
        const { data: followData } = await supabase
           .from('follows' as any)
           .select('*')
           .eq('follower_id', currentUser.id)
           .eq('following_id', profileId)
           .maybeSingle();
           
        this.isFollowing.set(!!followData);
      } else {
        this.isFollowing.set(false);
      }

    } catch (err) {
      console.error('Error:', err);
      this.userData.set(null);
    } finally {
      this.loading.set(false);
    }
  }

  // --- FOLLOW ACTIONS ---
  openFollowsModal(type: 'followers' | 'following') {
    this.followsModalType.set(type);
  }

  async toggleFollow() {
    const currentUser = this.auth.currentUser();
    const data = this.userData();
    if (!currentUser || !data) return;

    const targetUserId = data.profile.id;
    this.isFollowLoading.set(true);

    try {
      if (this.isFollowing()) {
        await supabase.from('follows' as any).delete()
          .eq('follower_id', currentUser.id)
          .eq('following_id', targetUserId);
          
        this.isFollowing.set(false);
        this.userData.update(d => {
          if (!d) return d;
          return { ...d, profile: { ...d.profile, follower_count: Math.max(0, (d.profile.follower_count || 1) - 1) } };
        });
      } else {
        await supabase.from('follows' as any).insert({
          follower_id: currentUser.id,
          following_id: targetUserId
        });
        
        this.isFollowing.set(true);
        this.userData.update(d => {
          if (!d) return d;
          return { ...d, profile: { ...d.profile, follower_count: (d.profile.follower_count || 0) + 1 } };
        });
      }
    } catch (err) {
      console.error('Follow toggle failed', err);
    } finally {
      this.isFollowLoading.set(false);
    }
  }

  // --- SORT CHANGE ---
  onSortChange(newSort: 'newest' | 'oldest' | 'highest_rated') {
    if (!(document as any).startViewTransition) {
      this.reviewSort.set(newSort);
      return;
    }

    (document as any).startViewTransition(() => {
      this.reviewSort.set(newSort);
      this.cdr.detectChanges(); 
    });
  }

  // --- REVIEW DELETION LOGIC ---
  initiateDelete(reviewId: number) { this.confirmDeleteId.set(reviewId); }
  cancelDelete() { this.confirmDeleteId.set(null); }

  async confirmDelete(reviewId: number) {
    this.confirmDeleteId.set(null); 
    try {
      const { error } = await supabase.from('reviews').delete().eq('id', reviewId);
      if (error) throw error;

      this.userData.update(data => {
        if (!data) return data;
        return { ...data, reviews: data.reviews.filter(r => r.id !== reviewId) };
      });
    } catch (err: any) {
      console.error('Failed to delete review:', err);
    }
  }

  // --- EDIT PROFILE LOGIC ---
  openEditProfileModal() {
    const data = this.userData();
    if (!data) return;

    const p = data.profile;
    this.editForm = {
      display_name: p.display_name || '',
      bio: p.bio || '',
      avatar_url: p.avatar_url || ''
    };
    this.selectedFile = null;
    this.previewAvatarUrl.set(null);
    this.showEditProfileModal.set(true);
  }

  closeEditProfileModal() {
    this.showEditProfileModal.set(false);
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      if (file.size > 2 * 1024 * 1024) {
        alert("File is too large. Please select an image under 2MB.");
        return;
      }
      this.selectedFile = file;
      this.previewAvatarUrl.set(URL.createObjectURL(file));
    }
  }

  async saveProfileChanges() {
    const data = this.userData();
    if (!data) return;

    this.loading.set(true); 
    try {
      if (this.selectedFile) {
        const publicUrl = await this.supabase.uploadAvatar(this.selectedFile);
        this.editForm.avatar_url = publicUrl;
      }

      await this.auth.updateProfile({
        username: data.profile.username, 
        display_name: this.editForm.display_name,
        bio: this.editForm.bio,
        avatar_url: this.editForm.avatar_url,
      }); 

      await this.fetchData(data.profile.username);
      this.closeEditProfileModal();
    } catch (err: any) {
      console.error(err);
    } finally {
      this.loading.set(false);
    }
  }

  // --- EDIT FAVORITES HANDLER ---
  onFavsSaved() {
    this.showEditFavsModal.set(false);
    const data = this.userData();
    if (data?.profile?.username) {
      this.fetchData(data.profile.username);
    }
  }
}