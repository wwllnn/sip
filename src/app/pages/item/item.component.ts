import { Component, OnInit, signal, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../services/supabase.service';
import { AuthService } from '../../services/auth.service';
import { supabase } from '../../supabase.client';
import { FallbackImageDirective } from '../../directives/fallback-image.directive';
import { ReviewCardComponent } from '../../components/review-card/review-card.component';

interface Review {
  id: number;
  user_id: string;
  rating: number;
  caption: string | null;
  created_at: string;
  price?: number | null; 
  image_url?: string | null;
  profiles: {
    username: string;
    display_name?: string;
    avatar_url: string | null;
  };
}

@Component({
  selector: 'app-item',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, FallbackImageDirective, ReviewCardComponent],
  template: `
    <!-- Fonts: Patrick Hand (Handwriting), Courier Prime (Receipt), VT323 (Retro Digital Timestamp) -->
    <link href="https://fonts.googleapis.com/css2?family=Patrick+Hand&family=Courier+Prime:wght@400;700&family=VT323&display=swap" rel="stylesheet">

    <div class="min-h-screen bg-[#F2F0E9] text-black font-sans selection:bg-[#FBCFE8] selection:text-black pb-24 bulletin-board relative overflow-x-hidden">
      
      <!-- REVIEW MODAL -->
      @if (showReviewModal()) {
        <div class="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div class="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" (click)="closeReviewModal()"></div>
          
          <div class="relative bg-white w-full max-w-xl p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] border-4 border-black animate-slide-up max-h-[90vh] overflow-y-auto custom-scrollbar">
            
            @if (showSuccess()) {
              <div class="text-center py-10 animate-fade-in">
                <div class="w-20 h-20 bg-black text-white border-4 border-black rounded-full flex items-center justify-center mx-auto mb-8 shadow-[6px_6px_0px_0px_#FBCFE8]">
                  <svg class="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="4"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path></svg>
                </div>
                <h3 class="text-4xl font-black uppercase tracking-tighter mb-3">Review Added</h3>
                <p class="font-bold text-stone-500 uppercase text-sm tracking-widest text-center">Entry recorded successfully.</p>
              </div>
            }
            
            @else if (!auth.currentUser()) {
              <div class="text-center py-10">
                <h2 class="text-4xl font-black uppercase tracking-tighter mb-6">Access Restricted</h2>
                <p class="font-bold text-stone-500 mb-12 text-lg uppercase leading-relaxed text-center">You must be logged into the registry to publish tasting notes.</p>
                <button type="button" (click)="closeReviewModal()" class="w-full bg-black text-white py-5 text-sm font-black uppercase tracking-widest border-2 border-black hover:bg-white hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  Close Terminal
                </button>
              </div>
            }

            @else {
              <div class="text-center mb-10">
                <h2 class="text-5xl font-black uppercase tracking-tighter text-black">Add Review</h2>
                <p class="text-sm font-black uppercase tracking-widest text-stone-400 mt-3 text-center">Item: {{ item()?.name }}</p>
              </div>

              <form (ngSubmit)="submitReview()" class="flex flex-col gap-6">
                
                <div class="flex flex-col gap-2 items-start mb-2">
                  <label class="text-xs font-black uppercase tracking-widest text-black">Rating Score</label>
                  <div class="flex items-center gap-4 bg-white border-4 border-black px-6 py-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] w-full sm:w-auto">
                    <div class="flex -space-x-1" (mouseleave)="hoverRating.set(0)">
                      @for (s of [1,2,3,4,5]; track s) {
                        <div class="relative w-10 h-10 sm:w-12 sm:h-12 transition-transform hover:scale-110">
                          <svg class="absolute inset-0 w-full h-full text-stone-200" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                          </svg>
                          <div class="absolute inset-0 overflow-hidden pointer-events-none transition-all duration-100" [style.width]="getStarWidth(s)">
                            <svg class="absolute inset-0 w-10 h-10 sm:w-12 sm:h-12 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                               <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" fill="currentColor"></path>
                            </svg>
                          </div>
                          <div class="absolute left-0 top-0 w-1/2 h-full z-10 cursor-pointer" (mouseenter)="hoverRating.set(s - 0.5)" (click)="reviewForm.rating = s - 0.5"></div>
                          <div class="absolute right-0 top-0 w-1/2 h-full z-10 cursor-pointer" (mouseenter)="hoverRating.set(s)" (click)="reviewForm.rating = s"></div>
                        </div>
                      }
                    </div>
                    <span class="text-3xl sm:text-4xl font-black text-black ml-4 w-10 text-center">{{ hoverRating() || reviewForm.rating }}</span>
                  </div>
                </div>

                <div class="flex flex-col gap-3 mt-2">
                  <label class="text-xs font-black uppercase tracking-widest text-black">Price Paid</label>
                  <div class="relative w-full sm:w-1/2">
                    <span class="absolute left-5 top-1/2 -translate-y-1/2 text-black font-black text-lg">$</span>
                    <input type="number" [(ngModel)]="reviewForm.price" name="price" step="0.01" class="w-full bg-stone-50 border-4 border-black pl-10 pr-5 py-4 text-lg font-black outline-none focus:bg-white transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                  </div>
                </div>

                <div class="flex flex-col gap-3">
                  <div class="flex justify-between items-end">
                    <label class="text-xs font-black uppercase tracking-widest text-black">Handwritten Note</label>
                    <span class="text-[10px] font-black" [class.text-red-500]="reviewForm.caption.length >= 300">{{ reviewForm.caption.length }}/300</span>
                  </div>
                  <textarea [(ngModel)]="reviewForm.caption" name="caption" maxlength="300" rows="4" placeholder="Describe the nuanced flavors..." class="w-full bg-stone-50 border-4 border-black px-5 py-4 text-2xl font-handwritten outline-none focus:bg-white transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] resize-none custom-scrollbar"></textarea>
                </div>

                <div class="flex flex-col gap-3">
                  <label class="text-xs font-black uppercase tracking-widest text-black">Photo Submission</label>
                  <input type="file" (change)="onFileSelected($event)" accept="image/*" class="block w-full text-xs text-stone-500 file:mr-6 file:py-3 file:px-6 file:bg-black file:text-white file:border-0 file:font-black file:uppercase file:tracking-widest cursor-pointer border-4 border-black p-2 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] bg-stone-50"/>
                  @if (previewPhotoUrl()) {
                    <div class="mt-4 relative w-32 h-32 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden rotate-[-2deg]">
                      <img [src]="previewPhotoUrl()" class="w-full h-full object-cover bg-white">
                      <button type="button" (click)="removePhoto()" class="absolute top-1 right-1 bg-red-500 text-white border-2 border-black rounded-full p-1 hover:scale-110 transition-transform shadow-sm">
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                      </button>
                    </div>
                  }
                </div>

                <div class="flex gap-6 mt-8">
                  <button type="button" (click)="closeReviewModal()" class="flex-1 py-5 text-xs font-black uppercase tracking-widest border-4 border-black hover:bg-stone-100 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">Cancel</button>
                  <button type="submit" [disabled]="isSubmitting()" class="flex-1 bg-black text-white py-5 text-xs font-black uppercase tracking-widest border-4 border-black hover:bg-stone-800 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                    {{ isSubmitting() ? 'SAVING...' : 'PUBLISH' }}
                  </button>
                </div>
              </form>
            }
          </div>
        </div>
      }

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 relative z-10">
        
        <!-- Breadcrumbs -->
        <div class="flex items-center gap-2 mb-8 pl-1">
          <div class="bg-white px-5 py-2 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] text-[10px] font-black uppercase tracking-widest">
            <a [routerLink]="['/']" class="hover:text-stone-500 transition-colors">Archive</a>
            <span class="mx-3 opacity-30">/</span>
            <span>Record Detail</span>
          </div>
        </div>

        @if (loading()) {
          <div class="h-[60vh] flex items-center justify-center">
            <div class="w-12 h-12 border-8 border-black border-t-transparent animate-spin"></div>
          </div>
        } 
        
        @else if (item(); as itemData) {
          <!-- THE MAIN BOARD HEADER -->
          <div class="flex flex-col lg:flex-row gap-10 lg:gap-12 mb-20 animate-fade-in-up">
            
            <!-- Item Info (Main Memo) -->
            <div class="lg:w-7/12 bg-white p-8 sm:p-12 shadow-[15px_15px_0px_0px_rgba(0,0,0,0.05)] border-4 border-black flex flex-col justify-center relative rotate-[-0.5deg]">
              <h1 class="text-5xl sm:text-7xl font-black uppercase tracking-tighter text-black mb-2 leading-[0.8] mt-2">
                {{ itemData.name }}
              </h1>
              
              <p class="text-stone-400 text-3xl font-handwritten mb-8">
                by {{ itemData.cafes?.name }}
              </p>

              <div class="flex flex-wrap gap-2 mb-10 justify-center sm:justify-start">
                @for (tag of itemData.tags; track tag) {
                  <span class="text-[10px] font-black uppercase tracking-widest text-stone-500 border-2 border-stone-200 px-3 py-1 bg-stone-50 shadow-sm">
                    #{{ tag }}
                  </span>
                }
              </div>

              <div class="flex flex-wrap items-center gap-6 relative z-10 justify-center sm:justify-start">
                <!-- COMMUNITY BADGE -->
                <div class="flex items-center gap-3 bg-white border-4 border-black px-4 py-2 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] rotate-[-1deg]">
                  <span class="text-3xl font-black leading-none">{{ itemData.average_rating || 'NEW' }}<span class="text-lg text-stone-200 ml-1">/5</span></span>
                  <div class="flex text-yellow-400">
                    <svg class="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z"/></svg>
                  </div>
                </div>
                
                <!-- MARKET PRICE RECEIPT -->
                <div class="relative drop-shadow-[4px_4px_0px_rgba(0,0,0,1)] rotate-2 flex w-fit font-receipt pt-1">
                  <div class="receipt-jagged bg-stone-400 p-[1px] flex">
                    <div class="receipt-jagged bg-white px-6 pt-4 pb-2 flex flex-col items-center justify-center min-w-[120px] text-black">
                      <span class="text-[7px] uppercase tracking-[0.3em] font-bold opacity-40 mb-1">MKT VALUE</span>
                      <span class="text-xl font-black tracking-tight leading-none">{{ displayPrice() }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Item Photo (Thick Polaroid Frame) -->
            <div class="lg:w-5/12 relative aspect-square shadow-[25px_25px_50px_-12px_rgba(0,0,0,0.2)] border-[20px] border-white bg-white rotate-[1.5deg]">
              <div class="w-full h-full overflow-hidden border-2 border-stone-100 bg-stone-50">
                <img [src]="itemData.image_url" appFallback [alt]="itemData.name" class="w-full h-full object-cover">
              </div>
            </div>
          </div>

          <!-- COMMUNITY RECORDS FEED -->
          <div class="px-1 max-w-4xl mx-auto">
            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12 border-b-4 border-black pb-6">
              <div class="flex items-center gap-4">
                <h2 class="text-4xl font-black uppercase tracking-tighter text-black leading-none">Curator Notes</h2>
                <span class="text-[10px] font-black text-white bg-black border-2 border-black px-3 py-1 uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                  {{ itemData.total_reviews }} Entries
                </span>
              </div>
              
              <button (click)="openReviewModal()" class="bg-white border-4 border-black px-6 py-2.5 text-xs font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none">
                + Append Record
              </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-x-8 sm:gap-y-10 pb-24">
              @for (review of itemData.reviews; track review.id) {
                <app-review-card 
                  [review]="review" 
                  [currentUserId]="auth.currentUser()?.id"
                  [fallbackItemName]="itemData.name"
                  [fallbackCafeName]="itemData.cafes?.name"
                  [showDelete]="true"
                  (delete)="confirmDelete($event)">
                </app-review-card>
              }
            </div>

            @if (!itemData.reviews || itemData.reviews.length === 0) {
              <div class="col-span-full py-24 text-center bg-white border-8 border-black border-dashed shadow-[15px_15px_0px_0px_rgba(0,0,0,0.05)]">
                <p class="text-4xl font-black uppercase tracking-tighter mb-6 opacity-20 text-black font-sans">Registry Empty</p>
                <p class="text-stone-500 font-bold uppercase text-lg tracking-widest mb-10 italic font-sans">Be the first to record a tasting entry for this archival item.</p>
                <button (click)="openReviewModal()" class="px-12 py-5 bg-black text-white text-sm font-black uppercase tracking-widest border-4 border-black hover:bg-white hover:text-black transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                  Add New Review
                </button>
              </div>
            }

          </div>
        }

      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    
    .bulletin-board {
      background-color: #F2F0E9;
      background-image: 
        radial-gradient(circle, #E2E0D9 1.4px, transparent 1.8px);
      background-size: 14px 14px;
    }

    .font-handwritten { font-family: 'Patrick Hand', cursive; }
    .font-receipt { font-family: 'Courier Prime', monospace; }
    .font-retro { font-family: 'VT323', monospace; }

    /* Index Notecard Texture (Ruled Blue Lines) */
    .notecard {
      background-color: #fff;
      background-image: 
        repeating-linear-gradient(transparent, transparent 23px, #e2e8f0 23px, #e2e8f0 24px);
      background-size: 100% 24px;
      background-position: 0 14px;
    }

    /* Custom Scrollbar for Card Text */
    .custom-scrollbar::-webkit-scrollbar { width: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #d6d3d1; border-radius: 10px; }
    .custom-scrollbar { scrollbar-width: thin; scrollbar-color: #d6d3d1 transparent; }

    /* Jagged Receipt Edges Effect */
    .receipt-jagged {
      clip-path: polygon(0 0, 5% 2%, 10% 0, 15% 2%, 20% 0, 25% 2%, 30% 0, 35% 2%, 40% 0, 45% 2%, 50% 0, 55% 2%, 60% 0, 65% 2%, 70% 0, 75% 2%, 80% 0, 85% 2%, 90% 0, 95% 2%, 100% 0, 100% 100%, 95% 98%, 90% 100%, 85% 98%, 80% 100%, 75% 98%, 70% 100%, 65% 98%, 60% 100%, 55% 98%, 50% 100%, 45% 98%, 40% 100%, 35% 98%, 30% 100%, 25% 98%, 20% 100%, 15% 98%, 10% 100%, 5% 98%, 0 100%);
    }

    @keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    .animate-slide-up { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }
    @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .animate-fade-in-up { animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ItemComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private supabaseService = inject(SupabaseService);
  public auth = inject(AuthService);

  item = signal<any>(null);
  loading = signal(true);

  // Review Modal State
  showReviewModal = signal(false);
  reviewForm = { rating: 5, caption: '', price: null as number | null };
  isSubmitting = signal(false);
  showSuccess = signal(false);
  errorMessage = signal('');
  
  // Interactive Stars Logic
  hoverRating = signal<number>(0);

  // File Upload State
  selectedFile = signal<File | null>(null);
  previewPhotoUrl = signal<string | null>(null);

  // Review Deletion State
  confirmDeleteId = signal<number | null>(null);

  // Computed formatting for Market Value display
  displayPrice = computed(() => {
    const currentItem = this.item();
    if (!currentItem) return 'N/A';
    if (currentItem.average_price) return `$${Number(currentItem.average_price).toFixed(2)}`;
    return currentItem.price || 'N/A';
  });

  getRelativeTime(date: string) {
    const now = new Date();
    const past = new Date(date);
    const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);

    if (diffInSeconds < 60) return 'just now';
    const minutes = Math.floor(diffInSeconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return past.toLocaleDateString();
  }

  async ngOnInit() {
    await this.auth.ensureSessionRestored();
    
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      if (!isNaN(id)) {
        await this.fetchItem(id);
      } else {
        this.loading.set(false);
      }
    } else {
      this.loading.set(false);
    }
  }

  async fetchItem(id: number) {
    this.loading.set(true);
    try {
      const data = await this.supabaseService.getItemDetails(id);
      this.item.set(data);
    } catch (err) {
      console.error('Could not fetch item details', err);
    } finally {
      this.loading.set(false);
    }
  }

  // --- INTERACTIVE STARS HELPERS ---
  
  getStarWidth(index: number): string {
    const current = this.hoverRating() || this.reviewForm.rating;
    if (current >= index) return '100%';
    if (current >= index - 0.5) return '50%';
    return '0%';
  }

  // --- REVIEW DELETION LOGIC ---

  initiateDelete(reviewId: number) {
    this.confirmDeleteId.set(reviewId);
  }

  cancelDelete() {
    this.confirmDeleteId.set(null);
  }

  async confirmDelete(reviewId: number) {
    this.confirmDeleteId.set(null); 

    try {
      const { error } = await supabase
        .from('reviews')
        .delete()
        .eq('id', reviewId);

      if (error) throw error;
      await this.fetchItem(this.item().id);
      
    } catch (err: any) {
      console.error('Failed to delete review:', err);
    }
  }

  // --- MODAL & UPLOAD LOGIC ---

  openReviewModal() {
    this.reviewForm = { rating: 5, caption: '', price: null };
    this.hoverRating.set(0);
    this.selectedFile.set(null);
    this.previewPhotoUrl.set(null);
    this.errorMessage.set('');
    this.showSuccess.set(false);
    this.showReviewModal.set(true);
  }

  closeReviewModal() {
    this.showReviewModal.set(false);
    this.showSuccess.set(false);
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        this.errorMessage.set("Image is too large. Please select a file under 2MB.");
        return;
      }
      this.errorMessage.set('');
      this.selectedFile.set(file);
      this.previewPhotoUrl.set(URL.createObjectURL(file));
    }
  }

  removePhoto() {
    this.selectedFile.set(null);
    this.previewPhotoUrl.set(null);
  }

  async submitReview() {
    const user = this.auth.currentUser();
    if (!user || !this.item()) return;

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    try {
      let uploadedImageUrl = null;
      if (this.selectedFile()) {
        uploadedImageUrl = await this.supabaseService.uploadReviewPhoto(this.selectedFile()!);
      }

      const { error } = await supabase.from('reviews').insert({
        user_id: user.id,
        item_id: this.item().id,
        rating: this.reviewForm.rating,
        caption: this.reviewForm.caption || null,
        price: this.reviewForm.price,
        image_url: uploadedImageUrl 
      });

      if (error) throw error;
 
      this.showSuccess.set(true);
      setTimeout(async () => {
        this.closeReviewModal();
        await this.fetchItem(this.item().id);
      }, 1500);

    } catch (err: any) {
      console.error('Error saving review:', err);
      this.errorMessage.set(err.message || 'Failed to submit tasting note.');
    } finally {
      this.isSubmitting.set(false);
    }
  }
}