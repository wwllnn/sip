import { Component, input, output, computed, signal, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FallbackImageDirective } from '../../directives/fallback-image.directive';
import { supabase } from '../../supabase.client';
import { Review } from '../../services/supabase.service';

@Component({
  selector: 'app-review-card',
  standalone: true,
  imports: [CommonModule, RouterLink, FallbackImageDirective],
  template: `
    <div class="polaroid-container relative h-full flex flex-col">
      <div class="bg-white p-4 sm:p-5 pb-6 sm:pb-8 border-2 border-stone-200 shadow-[12px_12px_0px_0px_rgba(0,0,0,0.02)] rotate-[0.5deg] h-full flex flex-col">
        
        <div class="relative w-full aspect-square bg-[#FAF9F6] border-2 border-black overflow-hidden shadow-inner mb-5">
          
          @if (showUserIdentity()) {
            <div class="absolute top-3 left-3 z-20 flex items-center gap-2.5 bg-white border-2 border-black p-1.5 pr-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rotate-[-2deg]">
              <div class="w-10 h-10 bg-stone-100 border-2 border-black overflow-hidden">
                <img [src]="displayAvatarUrl()" class="w-full h-full object-cover" appFallback>
              </div>
              <div class="flex flex-col leading-none">
                <a [routerLink]="['/user', review().profiles?.username]" class="text-xs font-black uppercase tracking-tight hover:text-[#FF499E] transition-colors font-sans">
                  {{ review().profiles?.display_name || review().profiles?.username }}
                </a>
                <span class="text-[8px] font-bold text-stone-400 uppercase mt-0.5 tracking-wider font-sans">{{ getRelativeTime(review().created_at) }}</span>
              </div>
            </div>
          }

          <div class="absolute top-3 right-3 z-20 flex items-center gap-2 bg-white border-2 border-black px-2.5 py-1.5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rotate-3">
             <span class="text-xl font-black translate-y-[0.5px]">{{ review().rating }}</span>
             <div class="flex gap-0.5">
                @for (s of [1,2,3,4,5]; track s) {
                  <div class="relative w-4 h-4">
                    <svg class="absolute inset-0 w-full h-full text-stone-200" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z" />
                    </svg>
                    <div class="absolute inset-0 overflow-hidden" [style.width]="review().rating >= s ? '100%' : (review().rating > s - 1 ? '50%' : '0%')">
                      <svg class="w-4 h-4 text-yellow-400" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z" />
                      </svg>
                    </div>
                  </div>
                }
             </div>
          </div>

          <a [routerLink]="['/cafe', displayCafeId()]" class="absolute bottom-3 left-3 z-30 bg-black text-white px-3 py-1.5 text-[10px] font-black uppercase tracking-widest shadow-[3px_3px_0px_0px_#FF499E] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all cursor-pointer">
            {{ displayCafeName() }}
          </a>

          <div class="absolute bottom-3 right-3 z-20 font-retro text-[#FF3E00] text-2xl pointer-events-none tracking-[0.05em] drop-shadow-[1px_1px_0px_rgba(0,0,0,1)]">
            {{ review().created_at | date:'yy MM dd HH:mm' }}
          </div>

          <img [src]="displayImageUrl() || ''" class="w-full h-full object-cover grayscale-[0.05] contrast-[1.05]" appFallback>
        </div>

        <div class="px-1 flex-1 flex flex-col">
          <div class="flex justify-between items-center gap-4">
            <div class="flex-1">
              <a [routerLink]="['/item', review().item_id]" class="group/link block">
                <h4 class="text-2xl font-black uppercase tracking-tighter leading-[0.7] group-hover/link:text-[#FF499E] transition-colors">
                  {{ displayItemName() }}
                </h4>
              </a>
            </div>

            @if (review().price) {
              <div class="relative drop-shadow-[3px_3px_0px_rgba(0,0,0,0.1)] rotate-2 shrink-0">
                 <div class="receipt-jagged bg-stone-400 p-[1px]">
                   <div class="receipt-jagged bg-white px-5 py-3 flex items-center justify-center min-w-[130px] font-receipt">
                     <span class="text-xl font-black text-black leading-none tracking-tighter">{{ review().price | currency }}</span>
                   </div>
                 </div>
              </div>
            }
          </div>
          @if (review().caption) {
            <div class="mt-3 pt-3 flex-1">
              <p class="text-lg leading-tight text-stone-800 tracking-tight font-handwritten max-w-[95%]">{{ review().caption }}</p>
            </div>
          }

          <div class="mt-4 pt-3 border-t-2 border-black border-dashed flex items-center justify-between">
             <button (click)="toggleLike()" class="flex items-center gap-2 px-3 py-1.5 border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none bg-white">
               <svg class="w-4 h-4 transition-colors duration-300" [class.text-[#FF499E]]="isLiked()" [class.fill-[#FF499E]]="isLiked()" [class.text-black]="!isLiked()" [attr.fill]="isLiked() ? '#FF499E' : 'none'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                 <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
               </svg>
               <span class="text-xs font-black uppercase tracking-widest leading-none mt-0.5">{{ likeCount() }}</span>
             </button>
          </div>
        </div>

        @if (showDelete() && isOwner()) {
          <div class="absolute -bottom-3 -right-2 z-40">
            @if (isConfirmingDelete()) {
              <div class="flex items-center gap-1 animate-fade-in bg-white border-2 border-black p-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                 <button (click)="onDeleteConfirm()" class="text-[9px] font-black bg-red-500 text-white border-2 border-black px-1.5 py-0.5 font-sans">SURE?</button>
                 <button (click)="isConfirmingDelete.set(false)" class="text-[9px] font-black bg-stone-100 border-2 border-black px-1.5 py-0.5 font-sans">X</button>
              </div>
            } @else {
              <button (click)="isConfirmingDelete.set(true)" class="text-stone-300 hover:text-red-500 transition-colors p-1.5 bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rotate-[-5deg]">
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="4"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
              </button>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; height: 100%; }
    .font-handwritten { font-family: 'Patrick Hand', cursive; }
    .font-receipt { font-family: 'Courier Prime', monospace; }
    .font-retro { font-family: 'VT323', monospace; }
    .receipt-jagged { clip-path: polygon(0 0, 5% 2%, 10% 0, 15% 2%, 20% 0, 25% 2%, 30% 0, 35% 2%, 40% 0, 45% 2%, 50% 0, 55% 2%, 60% 0, 65% 2%, 70% 0, 75% 2%, 80% 0, 85% 2%, 90% 0, 95% 2%, 100% 0, 100% 100%, 95% 98%, 90% 100%, 85% 98%, 80% 100%, 75% 98%, 70% 100%, 65% 98%, 60% 100%, 55% 98%, 50% 100%, 45% 98%, 40% 100%, 35% 98%, 30% 100%, 25% 98%, 20% 100%, 15% 98%, 10% 100%, 5% 98%, 0 100%); }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .animate-fade-in { animation: fadeIn 0.2s ease-out forwards; }
  `]
})
export class ReviewCardComponent implements OnInit {
  review = input.required<Review>();
  currentUserId = input<string | undefined>();
  
  showUserIdentity = input<boolean>(true);
  
  fallbackItemName = input<string>('');
  fallbackCafeName = input<string>('');
  fallbackCafeId = input<string | number>('');
  
  showDelete = input<boolean>(false);
  delete = output<number>();

  isConfirmingDelete = signal(false);
  
  // Likes State
  likeCount = signal(0);
  isLiked = signal(false);
  isLikeLoading = signal(false);

  displayItemName = computed(() => this.review().menu_items?.name || this.fallbackItemName());
  displayCafeName = computed(() => this.review().menu_items?.cafes?.name || this.fallbackCafeName());
  displayCafeId = computed(() => this.review().menu_items?.cafe_id || this.review().menu_items?.cafes?.id || this.fallbackCafeId());
  
  // Automatically falls back to the menu item image if a specific review photo doesn't exist
  displayImageUrl = computed(() => this.review().image_url || this.review().menu_items?.image_url);
  
  displayAvatarUrl = computed(() => this.review().profiles?.avatar_url || 'https://ui-avatars.com/api/?name=' + this.review().profiles?.username);
  
  isOwner = computed(() => !!this.currentUserId() && this.currentUserId() === this.review().user_id);

  ngOnInit() {
    this.fetchLikeData();
  }

  async fetchLikeData() {
    const rId = this.review().id;
    const uId = this.currentUserId();

    try {
      // Fetch total count of likes for this review
      const { count, error: countError } = await supabase
        .from('review_likes' as any)
        .select('*', { count: 'exact', head: true })
        .eq('review_id', rId);
        
      if (!countError) {
        this.likeCount.set(count || 0);
      }

      // See if the currently logged-in user liked it
      if (uId) {
        const { data, error: likeError } = await supabase
          .from('review_likes' as any)
          .select('user_id')
          .eq('review_id', rId)
          .eq('user_id', uId)
          .maybeSingle();
          
        if (!likeError) {
          this.isLiked.set(!!data);
        }
      }
    } catch (err) {
      console.error('Failed to load likes data:', err);
    }
  }

  async toggleLike() {
    const uId = this.currentUserId();
    
    if (!uId) {
      alert('You must be logged into your Curator account to save records.');
      return;
    }

    if (this.isLikeLoading()) return;
    this.isLikeLoading.set(true);

    const rId = this.review().id;
    const currentlyLiked = this.isLiked();

    // Optimistic UI Update
    this.isLiked.set(!currentlyLiked);
    this.likeCount.update(c => currentlyLiked ? Math.max(0, c - 1) : c + 1);

    try {
      if (currentlyLiked) {
        await supabase.from('review_likes' as any).delete().eq('review_id', rId).eq('user_id', uId);
      } else {
        await supabase.from('review_likes' as any).insert({ review_id: rId, user_id: uId });
      }
    } catch (err) {
      console.error('Like toggle failed', err);
      // Revert Optimistic Update if server fails
      this.isLiked.set(currentlyLiked);
      this.likeCount.update(c => currentlyLiked ? c + 1 : Math.max(0, c - 1));
    } finally {
      this.isLikeLoading.set(false);
    }
  }

  onDeleteConfirm() {
    this.delete.emit(this.review().id);
    this.isConfirmingDelete.set(false);
  }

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
}