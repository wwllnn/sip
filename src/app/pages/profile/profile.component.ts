import { Component, OnInit, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 
import { ActivatedRoute, RouterLink } from '@angular/router';

// Real Service Imports
import { SupabaseService } from '../../services/supabase.service';
import { AuthService } from '../../services/auth.service';
import { supabase } from '../../supabase.client';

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
  menu_items: {
    name: string;
    image_url: string;
    cafes: { id: number; name: string; }
  };
}

interface ProfileData {
  profile: Profile;
  reviews: Review[];
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="font-noto min-h-screen bg-[#FCFAF7] selection:bg-stone-200 relative">
      
      <!-- 1. EDIT PROFILE MODAL (Bio, Name, Avatar) -->
      @if (showEditProfileModal()) {
        <div class="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div class="absolute inset-0 bg-stone-900/60 backdrop-blur-sm transition-opacity" (click)="closeEditProfileModal()"></div>
          
          <div class="relative bg-[#FCFAF7] w-full max-w-lg p-8 shadow-2xl rounded-sm border border-stone-200 animate-slide-up max-h-[90vh] overflow-y-auto">
            <div class="text-center mb-8">
              <h2 class="text-2xl font-bold text-zinc-900">Edit Profile</h2>
              <p class="text-stone-500 text-sm italic">Update your public curator identity.</p>
            </div>

            <form (ngSubmit)="saveProfileChanges()" class="flex flex-col gap-5">
              <div class="flex flex-col gap-1.5">
                <label class="text-[10px] font-bold uppercase tracking-wider text-stone-500">Display Name</label>
                <input type="text" [(ngModel)]="editForm.display_name" name="displayName" class="w-full bg-stone-50 border border-stone-200 px-4 py-3 text-sm outline-none focus:border-stone-400 focus:bg-white transition-all placeholder-stone-300">
              </div>

              <div class="flex flex-col gap-1.5">
                <label class="text-[10px] font-bold uppercase tracking-wider text-stone-500">Bio</label>
                <textarea [(ngModel)]="editForm.bio" name="bio" rows="3" class="w-full bg-stone-50 border border-stone-200 px-4 py-3 text-sm outline-none focus:border-stone-400 focus:bg-white transition-all placeholder-stone-300 resize-none"></textarea>
              </div>

              <div class="flex flex-col gap-1.5">
                <label class="text-[10px] font-bold uppercase tracking-wider text-stone-500">Profile Picture</label>
                
                <div class="flex items-center gap-4">
                  <!-- Image Preview -->
                  <div class="w-12 h-12 rounded-full border border-stone-200 overflow-hidden bg-stone-100 flex-shrink-0">
                    <img [src]="previewAvatarUrl() || editForm.avatar_url || '[https://ui-avatars.com/api/?name=](https://ui-avatars.com/api/?name=)' + userData()!.profile.username + '&background=random&color=fff'" class="w-full h-full object-cover">
                  </div>
                  
                  <!-- File Input -->
                  <div class="flex-1">
                     <input 
                      type="file" 
                      (change)="onFileSelected($event)" 
                      accept="image/png, image/jpeg, image/webp"
                      class="block w-full text-xs text-stone-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-bold file:uppercase file:tracking-widest file:bg-zinc-900 file:text-white hover:file:bg-zinc-700 transition-all cursor-pointer"
                    />
                    <p class="text-[10px] text-stone-400 mt-2 italic">Max size 2MB. Supports JPG, PNG, WebP.</p>
                  </div>
                </div>
              </div>

              <div class="flex gap-4 mt-6">
                <button type="button" (click)="closeEditProfileModal()" class="flex-1 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-stone-500 hover:text-zinc-900 transition-colors border border-stone-200 hover:border-stone-400">Cancel</button>
                <button type="submit" [disabled]="loading()" class="flex-1 bg-zinc-900 text-white py-3 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-zinc-700 transition-colors disabled:opacity-50">
                  {{ loading() ? 'Saving...' : 'Save Changes' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- 2. EDIT FAVORITES MODAL (Top 3 Obsessions) -->
      @if (showEditFavsModal()) {
        <div class="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div class="absolute inset-0 bg-stone-900/60 backdrop-blur-sm transition-opacity" (click)="closeEditFavsModal()"></div>
          
          <div class="relative bg-[#FCFAF7] w-full max-w-lg p-8 shadow-2xl rounded-sm border border-stone-200 animate-slide-up max-h-[90vh] overflow-y-auto">
            <div class="text-center mb-8">
              <h2 class="text-2xl font-bold text-zinc-900">Edit Obsessions</h2>
              <p class="text-stone-500 text-sm italic">Highlight your top 3 favorite drinks.</p>
            </div>

            <form (ngSubmit)="saveFavChanges()" class="flex flex-col gap-5">
              <div class="flex flex-col gap-2 mt-2">
                
                <!-- Selected List -->
                <div class="flex flex-col gap-2 mb-1">
                  @for (fav of selectedFavs(); track fav.id; let i = $index) {
                    <div class="flex items-center justify-between p-3 bg-white border border-stone-200 rounded-sm shadow-sm">
                      <div class="flex items-center gap-3">
                         <span class="text-stone-400 font-bold text-xs">{{ i + 1 }}.</span>
                         <span class="text-sm text-zinc-900 font-bold">{{ fav.name }}</span>
                         <span class="text-[10px] uppercase text-stone-400 hidden sm:inline">at {{ fav.cafes?.name }}</span>
                      </div>
                      <button type="button" (click)="removeFavorite(i)" class="p-1 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-sm transition-colors">
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                      </button>
                    </div>
                  }
                </div>

                <!-- Search Input (Only show if less than 3) -->
                @if (selectedFavs().length < 3) {
                  <div class="flex flex-col mt-2">
                    <div class="flex">
                      <input 
                        type="text" 
                        [(ngModel)]="favSearch" 
                        (input)="hasSearched.set(false)"
                        (keydown.enter)="$event.preventDefault(); searchFavorites()"
                        name="favSearch" 
                        placeholder="e.g., 'Sharetea milk tea'..." 
                        class="w-full bg-white border border-stone-200 border-r-0 px-4 py-3 text-sm outline-none focus:border-stone-400 transition-all placeholder-stone-300 rounded-l-sm"
                      >
                      <button type="button" (click)="searchFavorites()" class="px-5 bg-stone-50 border border-stone-200 hover:bg-stone-100 transition-colors rounded-r-sm flex items-center justify-center text-stone-500 hover:text-zinc-900">
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                      </button>
                    </div>

                    <!-- Inline List Results -->
                    @if (favResults().length > 0) {
                      <div class="mt-2 bg-white border border-stone-200 rounded-sm shadow-inner max-h-56 overflow-y-auto flex flex-col">
                        @for (item of favResults(); track item.id) {
                          <div (click)="selectFavorite(item)" class="px-4 py-3 hover:bg-stone-50 cursor-pointer border-b border-stone-100 flex justify-between items-center last:border-b-0">
                            <span class="text-sm font-bold text-zinc-900">{{ item.name }}</span>
                            <span class="text-[10px] uppercase text-stone-400">{{ item.cafes.name }}</span>
                          </div>
                        }
                      </div>
                    } @else if (hasSearched() && favSearch().length > 0) {
                      <div class="mt-2 p-4 bg-stone-50 border border-stone-200 rounded-sm text-center">
                        <span class="text-xs text-stone-500 italic">No drinks found. Try adjusting your search.</span>
                      </div>
                    }
                  </div>
                } @else {
                  <div class="p-3 bg-stone-100 border border-stone-200 rounded-sm text-center mt-2">
                    <span class="text-xs text-stone-500 italic">You've selected your top 3. Remove one to add another.</span>
                  </div>
                }
              </div>

              <div class="flex gap-4 mt-6">
                <button type="button" (click)="closeEditFavsModal()" class="flex-1 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-stone-500 hover:text-zinc-900 transition-colors border border-stone-200 hover:border-stone-400">Cancel</button>
                <button type="submit" [disabled]="loading()" class="flex-1 bg-zinc-900 text-white py-3 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-zinc-700 transition-colors disabled:opacity-50">
                  {{ loading() ? 'Saving...' : 'Save Favorites' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- LOADING STATE -->
      @if (loading() && !userData()) {
        <div class="h-screen flex items-center justify-center">
          <span class="text-stone-400 italic animate-pulse tracking-widest uppercase text-[10px] font-bold">
            Locating curator...
          </span>
        </div>
      } 
      
      <!-- CONTENT STATE -->
      @else if (userData()) {
        <header class="pt-32 pb-16 px-6 border-b border-stone-200 relative">
          
          <div class="max-w-4xl mx-auto text-center relative">
            
            @if (isOwnProfile()) {
              <div class="absolute -top-16 right-0 sm:top-0">
                <button (click)="openEditProfileModal()" class="px-4 py-2 bg-white border border-stone-200 rounded-full shadow-sm text-[10px] font-bold uppercase tracking-widest text-zinc-900 hover:bg-stone-50 hover:border-stone-300 transition-all flex items-center gap-2">
                  <svg class="w-3.5 h-3.5 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                  Edit Profile
                </button>
              </div>
            }

            <div class="relative w-32 h-32 mx-auto mb-6">
              <div class="absolute inset-0 rounded-full border border-stone-200 translate-x-1 translate-y-1 transition-transform"></div>
              <img 
                [src]="userData()!.profile.avatar_url || '[https://ui-avatars.com/api/?name=](https://ui-avatars.com/api/?name=)' + userData()!.profile.username + '&background=random&color=fff'" 
                class="w-full h-full rounded-full object-cover border border-stone-200 bg-white relative z-10"
                [alt]="userData()!.profile.username"
              >
            </div>

            <div class="mb-8">
              <h1 class="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-900 mb-2">
                {{ userData()!.profile.display_name || userData()!.profile.username }}
              </h1>
              @if (userData()!.profile.display_name) {
                <p class="text-stone-400 text-sm font-bold tracking-widest uppercase">@{{ userData()!.profile.username }}</p>
              }
            </div>
            
            <p class="text-xl text-stone-500 italic font-light max-w-lg mx-auto mb-10 leading-relaxed">
              {{ userData()!.profile.bio || (isOwnProfile() ? 'Click Edit Profile to add your bio...' : 'A boba enthusiast exploring the American landscape.') }}
            </p>

            <!-- FAVORITE ITEMS DISPLAY -->
            @if (userData()!.profile.fav1 || userData()!.profile.fav2 || userData()!.profile.fav3 || isOwnProfile()) {
              <div class="mb-12 flex flex-col items-center gap-4 px-8 py-6 bg-white border border-stone-200 rounded-2xl shadow-sm inline-flex relative min-w-[300px]">
                
                @if (isOwnProfile()) {
                  <button (click)="openEditFavsModal()" class="absolute top-3 right-4 text-[9px] font-bold uppercase tracking-widest text-stone-400 hover:text-zinc-900 transition-colors flex items-center gap-1.5 px-2 py-1 rounded hover:bg-stone-50">
                     <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                     Edit
                  </button>
                }

                <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400 border-b border-stone-100 pb-2 w-full text-center">Current Obsessions</span>
                
                @if (userData()!.profile.fav1 || userData()!.profile.fav2 || userData()!.profile.fav3) {
                  <div class="flex flex-col sm:flex-row flex-wrap justify-center gap-3 w-full">
                    <!-- Fav 1 -->
                    @if (userData()!.profile.fav1) {
                      <a [routerLink]="['/item', userData()!.profile.fav1?.id]" class="flex items-center gap-2 px-4 py-2 bg-stone-50 border border-stone-200 rounded-full hover:bg-stone-100 transition-colors cursor-pointer">
                        <span class="text-sm">🧋</span>
                        <span class="text-sm font-bold text-zinc-900">{{ userData()!.profile.fav1?.name }}</span>
                      </a>
                    }
                    <!-- Fav 2 -->
                    @if (userData()!.profile.fav2) {
                      <a [routerLink]="['/item', userData()!.profile.fav2?.id]" class="flex items-center gap-2 px-4 py-2 bg-stone-50 border border-stone-200 rounded-full hover:bg-stone-100 transition-colors cursor-pointer">
                        <span class="text-sm">🧋</span>
                        <span class="text-sm font-bold text-zinc-900">{{ userData()!.profile.fav2?.name }}</span>
                      </a>
                    }
                    <!-- Fav 3 -->
                    @if (userData()!.profile.fav3) {
                      <a [routerLink]="['/item', userData()!.profile.fav3?.id]" class="flex items-center gap-2 px-4 py-2 bg-stone-50 border border-stone-200 rounded-full hover:bg-stone-100 transition-colors cursor-pointer">
                        <span class="text-sm">🧋</span>
                        <span class="text-sm font-bold text-zinc-900">{{ userData()!.profile.fav3?.name }}</span>
                      </a>
                    }
                  </div>
                } @else {
                  <p class="text-sm text-stone-400 italic font-light py-2">Add your top 3 drinks here.</p>
                }
              </div>
            }

            <div class="flex justify-center gap-12 text-center mt-4">
              <div class="flex flex-col">
                <span class="text-2xl font-bold text-zinc-900">{{ userData()!.reviews?.length || 0 }}</span>
                <span class="text-[10px] uppercase tracking-[0.2em] text-stone-400 font-bold">Reviews</span>
              </div>
              <div class="flex flex-col">
                <span class="text-2xl font-bold text-zinc-900">US</span>
                <span class="text-[10px] uppercase tracking-[0.2em] text-stone-400 font-bold">Region</span>
              </div>
            </div>
          </div>
        </header>

        <main class="max-w-7xl mx-auto px-6 py-20">
           <div class="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16">
            @for (review of userData()!.reviews; track review.id) {
              <div class="group flex flex-col gap-6">
                <!-- Card Header with Delete Logic -->
                <div class="flex items-center justify-between border-b border-stone-100 pb-4">
                  <div class="flex items-center gap-3">
                    <span class="text-3xl font-bold text-stone-300 group-hover:text-stone-400 transition-colors">
                      {{ review.rating }}<span class="text-lg text-stone-200 font-normal">/5</span>
                    </span>
                  </div>
                  
                  @if (confirmDeleteId() === review.id) {
                    <div class="flex items-center gap-2 animate-fade-in">
                      <span class="text-[10px] text-red-500 font-bold uppercase tracking-widest">Delete?</span>
                      <button (click)="confirmDelete(review.id)" class="text-[10px] text-white bg-red-500 hover:bg-red-600 px-2 py-0.5 rounded-sm uppercase tracking-widest font-bold transition-colors">Yes</button>
                      <button (click)="cancelDelete()" class="text-[10px] text-stone-500 hover:text-stone-800 bg-stone-100 hover:bg-stone-200 px-2 py-0.5 rounded-sm uppercase tracking-widest font-bold transition-colors">No</button>
                    </div>
                  } @else {
                    <div class="flex items-center gap-4">
                      <span class="text-[10px] uppercase tracking-widest text-stone-400 font-bold">
                        {{ review.created_at | date:'MMM d, y' }}
                      </span>
                      @if (isOwnProfile()) {
                        <button (click)="initiateDelete(review.id)" class="text-stone-300 hover:text-red-500 transition-colors" title="Delete Review">
                          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                      }
                    </div>
                  }
                </div>

                <div class="grid grid-cols-12 gap-6">
                  <div class="col-span-4 aspect-[4/5] bg-stone-100 overflow-hidden rounded-sm relative shadow-sm">
                    <img 
                      [src]="review.menu_items?.image_url" 
                      class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      [alt]="review.menu_items?.name"
                    >
                    <!-- Link to specific item using review.item_id -->
                    <a [routerLink]="['/item', review.item_id]" class="absolute inset-0 z-10"></a>
                  </div>

                  <div class="col-span-8 flex flex-col justify-center">
                    <h3 class="text-xl font-bold text-zinc-900 mb-1 leading-tight group-hover:text-stone-500 transition-colors">
                      {{ review.menu_items?.name }}
                    </h3>
                    <p class="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-4">
                      at {{ review.menu_items?.cafes?.name }}
                      @if (review.locations?.city) {
                         <span class="text-stone-300 ml-1">| {{ review.locations?.city }}</span>
                      }
                    </p>
                    <p class="text-stone-600 italic font-light leading-relaxed line-clamp-3">
                      "{{ review.caption }}"
                    </p>
                  </div>
                </div>
              </div>
            }
          </div>
        </main>
      }
      
      @else {
        <div class="h-screen flex flex-col items-center justify-center text-center p-6">
          <h2 class="text-2xl font-bold text-zinc-900 mb-4">Curator Not Found</h2>
          <a routerLink="/" class="text-[11px] font-bold uppercase tracking-widest border-b border-zinc-900 pb-1">Return to Feed</a>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    .font-noto { font-family: "Noto Serif", serif; }
    @keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    .animate-slide-up { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .animate-fade-in { animation: fadeIn 0.2s ease-out forwards; }
  `]
})
export class ProfileComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private supabase = inject(SupabaseService);
  private auth = inject(AuthService);

  userData = signal<ProfileData | null>(null);
  loading = signal(true);
  
  showEditProfileModal = signal(false);
  showEditFavsModal = signal(false);
  
  editForm = { display_name: '', bio: '', avatar_url: '' };
  selectedFile: File | null = null;
  previewAvatarUrl = signal<string | null>(null);
  
  favSearch = signal('');
  favResults = signal<FavoriteItem[]>([]);
  selectedFavs = signal<FavoriteItem[]>([]);
  hasSearched = signal(false);

  // Review Deletion State
  confirmDeleteId = signal<number | null>(null);

  isOwnProfile = computed(() => {
    const currentUserId = this.auth.currentUser()?.id;
    const profileId = this.userData()?.profile?.id;
    return currentUserId && profileId && currentUserId === profileId;
  });

  async ngOnInit() {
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
      this.userData.set(result as ProfileData);
    } catch (err) {
      console.error('Error:', err);
      this.userData.set(null);
    } finally {
      this.loading.set(false);
    }
  }

  // --- REVIEW DELETION LOGIC ---

  initiateDelete(reviewId: number) {
    this.confirmDeleteId.set(reviewId);
  }

  cancelDelete() {
    this.confirmDeleteId.set(null);
  }

  async confirmDelete(reviewId: number) {
    this.confirmDeleteId.set(null); // Close the inline confirm UI

    try {
      const { error } = await supabase
        .from('reviews')
        .delete()
        .eq('id', reviewId);

      if (error) throw error;

      // Optimistically update the UI to instantly remove the review
      this.userData.update(data => {
        if (!data) return data;
        return {
          ...data,
          reviews: data.reviews.filter(r => r.id !== reviewId)
        };
      });
      
    } catch (err: any) {
      console.error('Failed to delete review:', err);
    }
  }

  // --- 1. EDIT PROFILE LOGIC ---

  openEditProfileModal() {
    const p = this.userData()!.profile;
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

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File is too large. Please select an image under 2MB.");
        return;
      }
      this.selectedFile = file;
      this.previewAvatarUrl.set(URL.createObjectURL(file));
    }
  }

  async saveProfileChanges() {
    this.loading.set(true); 
    try {
      if (this.selectedFile) {
        const publicUrl = await this.supabase.uploadAvatar(this.selectedFile);
        this.editForm.avatar_url = publicUrl;
      }

      await this.auth.updateProfile({
        username: this.userData()!.profile.username, 
        display_name: this.editForm.display_name,
        bio: this.editForm.bio,
        avatar_url: this.editForm.avatar_url,
      } as any); 

      await this.fetchData(this.userData()!.profile.username);
      this.closeEditProfileModal();
    } catch (err: any) {
      console.error(err);
    } finally {
      this.loading.set(false);
    }
  }

  // --- 2. EDIT FAVORITES LOGIC ---

  openEditFavsModal() {
    const p = this.userData()!.profile;
    const favs: FavoriteItem[] = [];
    if (p.fav1) favs.push(p.fav1);
    if (p.fav2) favs.push(p.fav2);
    if (p.fav3) favs.push(p.fav3);
    
    this.selectedFavs.set(favs);
    this.favSearch.set('');
    this.favResults.set([]);
    this.hasSearched.set(false);
    this.showEditFavsModal.set(true);
  }

  closeEditFavsModal() {
    this.showEditFavsModal.set(false);
  }

  async searchFavorites() {
    const term = this.favSearch().trim();
    if (term.length === 0) {
      this.favResults.set([]);
      this.hasSearched.set(false);
      return;
    }
    
    this.hasSearched.set(true);
    
    try {
      const lowerTerm = term.toLowerCase();
      const words = lowerTerm.split(/\s+/).filter(w => w.length > 1);
      
      if (words.length === 0) return;

      const firstWord = words[0];
      const lastWord = words[words.length - 1];

      const queries = [
        supabase.from('menu_items').select('id, name, image_url, cafes!inner(name)').ilike('name', `%${firstWord}%`).limit(20),
        supabase.from('menu_items').select('id, name, image_url, cafes!inner(name)').ilike('cafes.name', `%${firstWord}%`).limit(20)
      ];

      if (words.length > 1 && firstWord !== lastWord) {
        queries.push(supabase.from('menu_items').select('id, name, image_url, cafes!inner(name)').ilike('name', `%${lastWord}%`).limit(20));
        queries.push(supabase.from('menu_items').select('id, name, image_url, cafes!inner(name)').ilike('cafes.name', `%${lastWord}%`).limit(20));
      }

      const results = await Promise.all(queries);
      
      const uniqueMap = new Map<number, FavoriteItem>();
      results.forEach(res => {
        if (res.data) {
          (res.data as unknown as FavoriteItem[]).forEach(item => uniqueMap.set(item.id, item));
        }
      });

      const candidates = Array.from(uniqueMap.values()).map(item => {
        const fullString = `${item.cafes.name} ${item.name}`.toLowerCase();
        
        let score = 0;
        words.forEach(w => {
          if (fullString.includes(w)) score += 1;
        });
        
        if (fullString.includes(lowerTerm)) score += 5;
        
        return { item, score };
      });

      const ranked = candidates
        .filter(c => c.score > 0)
        .sort((a, b) => b.score - a.score)
        .map(c => c.item);
      
      this.favResults.set(ranked.slice(0, 10));
    } catch (err) {
      console.error('Error searching items:', err);
      this.favResults.set([]);
    }
  }

  selectFavorite(item: FavoriteItem) {
    if (this.selectedFavs().length < 3) {
      if (!this.selectedFavs().find(f => f.id === item.id)) {
        this.selectedFavs.update(favs => [...favs, item]);
      }
    }
    this.favResults.set([]);
    this.favSearch.set('');
    this.hasSearched.set(false);
  }

  removeFavorite(index: number) {
    this.selectedFavs.update(favs => favs.filter((_, i) => i !== index));
  }

  async saveFavChanges() {
    this.loading.set(true); 
    try {
      const favs = this.selectedFavs();
      
      await this.auth.updateProfile({
        username: this.userData()!.profile.username, 
        fav_1_id: favs[0]?.id || null,
        fav_2_id: favs[1]?.id || null,
        fav_3_id: favs[2]?.id || null,
      } as any); 

      await this.fetchData(this.userData()!.profile.username);
      this.closeEditFavsModal();
    } catch (err: any) {
      console.error(err);
    } finally {
      this.loading.set(false);
    }
  }
}
