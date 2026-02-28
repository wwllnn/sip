import { Component, OnInit, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../services/supabase.service';
import { AuthService } from '../../services/auth.service';
import { supabase } from '../../supabase.client';

@Component({
  selector: 'app-item',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="font-noto min-h-screen bg-[#FCFAF7] selection:bg-stone-200 relative">
      
      <!-- REVIEW MODAL -->
      @if (showReviewModal()) {
        <div class="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div class="absolute inset-0 bg-stone-900/60 backdrop-blur-sm transition-opacity" (click)="closeReviewModal()"></div>
          
          <div class="relative bg-[#FCFAF7] w-full max-w-lg p-8 shadow-2xl rounded-sm border border-stone-200 animate-slide-up">
            
            <!-- Success State -->
            @if (showSuccess()) {
              <div class="text-center py-8 animate-fade-in">
                <div class="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                </div>
                <h3 class="text-2xl font-bold text-zinc-900 mb-2">Note Recorded</h3>
                <p class="text-stone-500 italic">Your review has been added to the archive.</p>
              </div>
            }
            
            <!-- Authentication Required State -->
            @else if (!auth.currentUser()) {
              <div class="text-center py-8">
                <h2 class="text-2xl font-bold text-zinc-900 mb-4">Curator Access Required</h2>
                <p class="text-stone-500 italic mb-8">You must be logged in to add tasting notes. Please sign in via the top menu.</p>
                <button type="button" (click)="closeReviewModal()" class="text-[11px] font-bold uppercase tracking-[0.2em] border-b border-zinc-900 pb-1 hover:text-stone-500 hover:border-stone-500 transition-colors">
                  Close Window
                </button>
              </div>
            }

            <!-- Form State -->
            @else {
              <div class="text-center mb-8">
                <h2 class="text-2xl font-bold text-zinc-900">Tasting Notes</h2>
                <p class="text-stone-500 text-sm italic">Record your thoughts on the {{ item()?.name }}.</p>
              </div>
              <form (ngSubmit)="submitReview()" class="flex flex-col gap-5">
                <div class="flex flex-col gap-1.5">
                  <label class="text-[10px] font-bold uppercase tracking-wider text-stone-500">Rating (1-5)</label>
                  <input 
                    type="number" 
                    [(ngModel)]="reviewForm.rating" 
                    name="rating" 
                    min="1" 
                    max="5" 
                    required 
                    class="w-full bg-stone-50 border border-stone-200 px-4 py-3 text-sm outline-none focus:border-stone-400 focus:bg-white transition-all placeholder-stone-300 rounded-sm"
                  >
                </div>
                <div class="flex flex-col gap-1.5">
                  <label class="text-[10px] font-bold uppercase tracking-wider text-stone-500">Caption</label>
                  <textarea 
                    [(ngModel)]="reviewForm.caption" 
                    name="caption" 
                    rows="3" 
                    required 
                    placeholder="What notes did you pick up?" 
                    class="w-full bg-stone-50 border border-stone-200 px-4 py-3 text-sm outline-none focus:border-stone-400 focus:bg-white transition-all placeholder-stone-300 resize-none rounded-sm"
                  ></textarea>
                </div>

                @if (errorMessage()) {
                  <div class="p-3 bg-red-50 border border-red-100 text-red-600 text-xs italic text-center">
                    {{ errorMessage() }}
                  </div>
                }

                <div class="flex gap-4 mt-6">
                  <button type="button" (click)="closeReviewModal()" class="flex-1 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-stone-500 hover:text-zinc-900 transition-colors border border-stone-200 hover:border-stone-400">Cancel</button>
                  <button type="submit" [disabled]="isSubmitting()" class="flex-1 bg-zinc-900 text-white py-3 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-zinc-700 transition-colors disabled:opacity-50">
                    {{ isSubmitting() ? 'Saving...' : 'Publish' }}
                  </button>
                </div>
              </form>
            }
          </div>
        </div>
      }

      <!-- Loading State -->
      @if (loading()) {
        <div class="h-screen flex items-center justify-center">
          <div class="flex flex-col items-center gap-4">
            <span class="text-stone-400 italic animate-pulse tracking-widest uppercase text-[10px] font-bold">
              Fetching details...
            </span>
          </div>
        </div>
      } 
      
      <!-- Content State -->
      @else if (item()) {
        <main class="max-w-4xl mx-auto px-6 py-16 sm:py-24">
          
          <!-- Back Link -->
          <a [routerLink]="['/cafe', item().cafe_id]" class="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400 hover:text-zinc-900 transition-colors mb-12">
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
            Back to {{ item().cafes?.name }}
          </a>

          <!-- Item Header -->
          <header class="mb-20">
            <div class="relative w-full aspect-video md:aspect-[21/9] overflow-hidden bg-stone-100 rounded-sm mb-12 shadow-sm">
              <img [src]="item().image_url" [alt]="item().name" class="w-full h-full object-cover">
            </div>

            <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200 pb-10">
              <div>
                <h1 class="text-5xl sm:text-7xl font-bold tracking-tighter text-zinc-900 mb-4 leading-none">{{ item().name }}</h1>
                <p class="text-xl text-stone-400 italic font-light flex items-center flex-wrap gap-2">
                  <span>Crafted by {{ item().cafes?.name }}</span>
                  
                  <!-- DISPLAY PRE-CALCULATED DB STATS -->
                  @if (item().total_reviews > 0) {
                    <span class="text-stone-300 mx-1">•</span>
                    <span class="text-zinc-900 font-bold not-italic">
                      {{ item().average_rating }} 
                      <span class="text-sm font-normal text-stone-400 italic">Avg ({{ item().total_reviews }} Notes)</span>
                    </span>
                  }
                </p>
              </div>
              <div class="text-left md:text-right">
                <span class="block text-3xl font-bold text-zinc-900">{{ item().price }}</span>
                <div class="flex flex-wrap justify-start md:justify-end gap-2 mt-3">
                  @for (tag of item().tags; track tag) {
                    <span class="text-[10px] uppercase tracking-widest font-semibold text-stone-400 italic bg-stone-100 px-2 py-1 rounded-sm">#{{ tag }}</span>
                  }
                </div>
              </div>
            </div>
          </header>

          <!-- Tasting Notes Section -->
          <section>
            <div class="flex items-center justify-between mb-12">
              <h2 class="text-2xl font-bold tracking-tight text-zinc-900">Community Tasting Notes</h2>
              <button (click)="openReviewModal()" class="px-4 py-2 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded-sm hover:bg-zinc-700 transition-colors shadow-sm flex items-center gap-2">
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                Add Note
              </button>
            </div>

            <!-- Reviews Feed -->
            <div class="flex flex-col gap-10">
              @for (review of item().reviews; track review.id) {
                <div class="flex flex-col sm:flex-row gap-6 p-6 sm:p-8 bg-white border border-stone-100 rounded-sm shadow-sm">
                  
                  <!-- Reviewer Info -->
                  <div class="sm:w-1/4 flex flex-row sm:flex-col items-center sm:items-start gap-4 sm:gap-2 sm:border-r border-stone-100 sm:pr-6">
                    <img 
                      [src]="review.profiles?.avatar_url || '[https://ui-avatars.com/api/?name=](https://ui-avatars.com/api/?name=)' + review.profiles?.username + '&background=random&color=fff'" 
                      class="w-12 h-12 rounded-full object-cover border border-stone-200"
                    >
                    <div class="flex flex-col">
                      <a [routerLink]="['/user', review.profiles?.username]" class="text-sm font-bold text-zinc-900 hover:underline hover:text-stone-500 transition-colors">
                        {{ review.profiles?.display_name || review.profiles?.username }}
                      </a>
                      <span class="text-[10px] uppercase tracking-widest text-stone-400">{{ review.created_at | date:'mediumDate' }}</span>
                    </div>
                  </div>

                  <!-- Review Body -->
                  <div class="sm:w-3/4 flex flex-col justify-center">
                    
                    <!-- Header inside review body (Rating & Delete action) -->
                    <div class="flex items-center justify-between mb-3 text-zinc-900">
                      <div class="flex items-center gap-1">
                        <span class="text-2xl font-bold">{{ review.rating }}</span><span class="text-stone-300">/5</span>
                      </div>
                      
                      <!-- Delete UI -->
                      @if (confirmDeleteId() === review.id) {
                        <div class="flex items-center gap-2 animate-fade-in">
                          <span class="text-[10px] text-red-500 font-bold uppercase tracking-widest">Delete?</span>
                          <button (click)="confirmDelete(review.id)" class="text-[10px] text-white bg-red-500 hover:bg-red-600 px-2 py-0.5 rounded-sm uppercase tracking-widest font-bold transition-colors">Yes</button>
                          <button (click)="cancelDelete()" class="text-[10px] text-stone-500 hover:text-stone-800 bg-stone-100 hover:bg-stone-200 px-2 py-0.5 rounded-sm uppercase tracking-widest font-bold transition-colors">No</button>
                        </div>
                      } @else if (auth.currentUser()?.id === review.user_id) {
                        <button (click)="initiateDelete(review.id)" class="text-stone-300 hover:text-red-500 transition-colors" title="Delete Review">
                          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                      }
                    </div>

                    <p class="text-stone-600 italic font-light leading-relaxed">
                      "{{ review.caption }}"
                    </p>
                  </div>
                </div>
              }

              @if (!item().reviews || item().reviews.length === 0) {
                <div class="text-center py-16 border border-dashed border-stone-200 rounded-sm bg-stone-50">
                  <p class="text-stone-400 italic mb-4">No tasting notes recorded yet.</p>
                  <button (click)="openReviewModal()" class="text-[11px] font-bold uppercase tracking-widest border-b border-stone-900 pb-1 hover:text-stone-600 transition-colors">Be the first to review</button>
                </div>
              }
            </div>
          </section>

        </main>
      }

      <!-- Error State -->
      @else {
        <div class="h-screen flex flex-col items-center justify-center text-center p-6">
          <h2 class="text-2xl font-bold text-zinc-900 mb-4 tracking-tighter">Item Not Found</h2>
          <p class="text-stone-500 italic mb-8">The requested item could not be retrieved.</p>
          <a routerLink="/" class="text-[11px] font-bold uppercase tracking-widest border-b border-zinc-900 pb-1">Return to Feed</a>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; font-family: "Noto Serif", serif; }
    .font-noto { font-family: "Noto Serif", serif; }
    @keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    .animate-slide-up { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }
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
  reviewForm = { rating: 5, caption: '' };
  isSubmitting = signal(false);
  showSuccess = signal(false);
  errorMessage = signal('');

  // Review Deletion State
  confirmDeleteId = signal<number | null>(null);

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

      // Optimistically update the UI to instantly remove the review
      // The database trigger updates the menu_item in the background, 
      // but we wait for the fetchItem call below to get the fresh data.
      await this.fetchItem(this.item().id);
      
    } catch (err: any) {
      console.error('Failed to delete review:', err);
    }
  }

  // --- MODAL LOGIC ---

  openReviewModal() {
    this.reviewForm = { rating: 5, caption: '' };
    this.errorMessage.set('');
    this.showSuccess.set(false);
    this.showReviewModal.set(true);
  }

  closeReviewModal() {
    this.showReviewModal.set(false);
    this.showSuccess.set(false);
  }

  async submitReview() {
    const user = this.auth.currentUser();
    if (!user || !this.item()) return;

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    try {
      const { error } = await supabase.from('reviews').insert({
        user_id: user.id,
        item_id: this.item().id,
        rating: this.reviewForm.rating,
        caption: this.reviewForm.caption
      });

      if (error) throw error;

      this.showSuccess.set(true);
      setTimeout(async () => {
        this.closeReviewModal();
        // Refresh item to pull the new review AND the freshly updated average rating/count from the DB trigger!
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
