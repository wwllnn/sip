import { Component, input, output, computed, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FallbackImageDirective } from '../../directives/fallback-image.directive';

@Component({
  selector: 'app-review-card',
  standalone: true,
  imports: [CommonModule, RouterLink, FallbackImageDirective],
  template: `
    @if (displayImageUrl()) {
      <!-- SMALLER POLAROID VARIANT -->
      <div class="polaroid-container relative transition-transform duration-300 h-full flex flex-col">
        <div class="bg-white p-4 sm:p-5 pb-6 sm:pb-8 border-2 border-stone-200 shadow-[12px_12px_0px_0px_rgba(0,0,0,0.02)] rotate-[0.5deg] h-full flex flex-col">
          
          <div class="relative w-full aspect-square bg-[#FAF9F6] border-2 border-black overflow-hidden shadow-inner mb-5">
            
            <!-- USER IDENTITY STICKER (Conditionally Rendered) -->
            @if (showUserIdentity()) {
              <div class="absolute top-3 left-3 z-20 flex items-center gap-2 bg-white border-2 border-black p-1 pr-2.5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rotate-[-2deg]">
                <div class="w-8 h-8 bg-stone-100 border-2 border-black overflow-hidden">
                  <img [src]="displayAvatarUrl()" class="w-full h-full object-cover" appFallback>
                </div>
                <div class="flex flex-col leading-none">
                  <a [routerLink]="['/user', review().profiles?.username]" class="text-[9px] font-black uppercase tracking-tight hover:text-[#FF499E] transition-colors font-sans">
                    {{ review().profiles?.display_name || review().profiles?.username }}
                  </a>
                  <span class="text-[6px] font-bold text-stone-400 uppercase mt-0.5 tracking-wider font-sans">{{ getRelativeTime(review().created_at) }}</span>
                </div>
              </div>
            }

            <!-- RATING STICKER -->
            <div class="absolute top-3 right-3 z-20 flex items-center gap-2 bg-white border-2 border-black px-2 py-1 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rotate-3">
               <span class="text-lg font-black translate-y-[0.5px]">{{ review().rating }}</span>
               <div class="flex gap-0.5">
                  @for (s of [1,2,3,4,5]; track s) {
                    <div class="relative w-3.5 h-3.5">
                      <svg class="absolute inset-0 w-full h-full text-stone-200" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z" />
                      </svg>
                      <div class="absolute inset-0 overflow-hidden" [style.width]="review().rating >= s ? '100%' : (review().rating > s - 1 ? '50%' : '0%')">
                        <svg class="w-3.5 h-3.5 text-yellow-400" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z" />
                        </svg>
                      </div>
                    </div>
                  }
               </div>
            </div>

            <!-- CAFE OVERLAY -->
            <div class="absolute bottom-3 left-3 z-20 bg-black text-white px-2 py-1 text-[8px] font-black uppercase tracking-widest shadow-[3px_3px_0px_0px_#FF499E] pointer-events-none">
              {{ displayCafeName() }}
            </div>

            <!-- RETRO TIMESTAMP -->
            <div class="absolute bottom-3 right-3 z-20 font-retro text-[#FF3E00] text-2xl pointer-events-none tracking-[0.05em] drop-shadow-[1px_1px_0px_rgba(0,0,0,1)]">
              {{ review().created_at | date:'yy MM dd HH:mm' }}
            </div>

            <img [src]="displayImageUrl()" class="w-full h-full object-cover grayscale-[0.05] contrast-[1.05]" appFallback>
          </div>

          <!-- FOOTER INFO -->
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
              <div class="mt-3 pt-3 border-t border-stone-100 flex-1">
                <p class="text-lg leading-tight text-stone-800 tracking-tight font-handwritten max-w-[95%]">{{ review().caption }}</p>
              </div>
            }
          </div>

          <!-- TRASH ACTION -->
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
    } @else {
      <!-- SMALLER INDEX CARD VARIANT -->
      <div class="notecard bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-4 flex flex-col gap-2 relative transition-transform hover:-translate-y-0.5 h-full">
        
        <div class="flex items-center justify-between border-b-2 border-black border-dashed pb-2">
          
          @if (showUserIdentity()) {
            <div class="flex items-center gap-2">
              <div class="w-7 h-7 bg-white border-2 border-black overflow-hidden shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rotate-[-3deg]">
                <img [src]="displayAvatarUrl()" class="w-full h-full object-cover" appFallback>
              </div>
              <div class="flex flex-col leading-none">
                <a [routerLink]="['/user', review().profiles?.username]" class="text-[9px] font-black uppercase tracking-tight hover:text-[#FF499E] font-sans">
                  {{ review().profiles?.display_name || review().profiles?.username }}
                </a>
                <span class="text-[6px] font-bold text-stone-400 uppercase tracking-widest font-sans">{{ getRelativeTime(review().created_at) }}</span>
              </div>
            </div>
          } @else {
            <span class="text-[8px] font-bold text-stone-400 uppercase tracking-widest font-sans translate-y-[2px]">{{ getRelativeTime(review().created_at) }} // Archive Entry</span>
          }

          <div class="flex items-center gap-1 bg-black text-white px-2 py-0.5 shadow-[2px_2px_0px_0px_#FF499E] rotate-2">
            <span class="text-[10px] font-black">{{ review().rating }}</span>
            <div class="flex gap-0.5">
              @for (s of [1,2,3,4,5]; track s) {
                <div class="relative w-2.5 h-2.5">
                  <svg class="absolute inset-0 w-full h-full text-stone-700" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z" />
                  </svg>
                  <div class="absolute inset-0 overflow-hidden" [style.width]="review().rating >= s ? '100%' : (review().rating > s - 1 ? '50%' : '0%')">
                    <svg class="w-2.5 h-2.5 text-yellow-400" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z" />
                    </svg>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>

        <div class="flex justify-between items-center gap-4 mt-1">
          <div class="flex-1">
            <a [routerLink]="['/item', review().item_id]" class="group/link block">
              <h4 class="text-lg font-black uppercase tracking-tighter leading-none group-hover/link:text-[#FF499E] transition-colors font-sans">
                {{ displayItemName() }}
              </h4>
            </a>
            <span class="text-[7px] font-black uppercase tracking-widest text-stone-400 mt-1 block font-sans">At {{ displayCafeName() }}</span>
          </div>

          @if (review().price) {
            <div class="relative rotate-1 shrink-0">
               <div class="receipt-jagged bg-stone-300 p-[1px]">
                 <div class="receipt-jagged bg-white px-3 py-2 flex items-center justify-center min-w-[100px] font-receipt">
                   <span class="text-lg font-black text-black leading-none tracking-tighter">{{ review().price | currency }}</span>
                 </div>
               </div>
            </div>
          }
        </div>

        @if (review().caption) {
          <p class="text-base leading-tight text-stone-800 tracking-tight font-handwritten px-1 mt-1">
            {{ review().caption }}
          </p>
        }

        <!-- TRASH ACTION -->
        @if (showDelete() && isOwner()) {
          <div class="absolute bottom-2 right-2 z-40">
            @if (isConfirmingDelete()) {
              <div class="flex items-center gap-1 animate-fade-in font-sans">
                 <button (click)="onDeleteConfirm()" class="text-[9px] font-black bg-red-500 text-white border-2 border-black px-1.5 py-0.5">SURE?</button>
                 <button (click)="isConfirmingDelete.set(false)" class="text-[9px] font-black bg-stone-100 border-2 border-black px-1.5 py-0.5">X</button>
              </div>
            } @else {
              <button (click)="isConfirmingDelete.set(true)" class="text-stone-300 hover:text-red-500 transition-colors p-1">
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="4"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
              </button>
            }
          </div>
        }
      </div>
    }
  `,
  styles: [`
    :host { display: block; height: 100%; }
    .font-handwritten { font-family: 'Patrick Hand', cursive; }
    .font-receipt { font-family: 'Courier Prime', monospace; }
    .font-retro { font-family: 'VT323', monospace; }
    .notecard { 
      background-color: #fff; 
      background-image: repeating-linear-gradient(transparent, transparent 23px, #e2e8f0 23px, #e2e8f0 24px); 
      background-size: 100% 24px; background-position: 0 14px; 
    }
    .receipt-jagged { clip-path: polygon(0 0, 5% 2%, 10% 0, 15% 2%, 20% 0, 25% 2%, 30% 0, 35% 2%, 40% 0, 45% 2%, 50% 0, 55% 2%, 60% 0, 65% 2%, 70% 0, 75% 2%, 80% 0, 85% 2%, 90% 0, 95% 2%, 100% 0, 100% 100%, 95% 98%, 90% 100%, 85% 98%, 80% 100%, 75% 98%, 70% 100%, 65% 98%, 60% 100%, 55% 98%, 50% 100%, 45% 98%, 40% 100%, 35% 98%, 30% 100%, 25% 98%, 20% 100%, 15% 98%, 10% 100%, 5% 98%, 0 100%); }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .animate-fade-in { animation: fadeIn 0.2s ease-out forwards; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReviewCardComponent {
  review = input.required<any>();
  currentUserId = input<string | undefined>();
  
  // NEW: Allows hiding the curator identity sticker (e.g. on Profile pages)
  showUserIdentity = input<boolean>(true);
  
  fallbackItemName = input<string>('');
  fallbackCafeName = input<string>('');
  
  showDelete = input<boolean>(false);
  delete = output<number>();

  isConfirmingDelete = signal(false);

  displayItemName = computed(() => this.review().menu_items?.name || this.fallbackItemName());
  displayCafeName = computed(() => this.review().menu_items?.cafes?.name || this.fallbackCafeName());
  displayImageUrl = computed(() => this.review().image_url || this.review().menu_items?.image_url);
  displayAvatarUrl = computed(() => this.review().profiles?.avatar_url || 'https://ui-avatars.com/api/?name=' + this.review().profiles?.username);
  
  isOwner = computed(() => !!this.currentUserId() && this.currentUserId() === this.review().user_id);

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