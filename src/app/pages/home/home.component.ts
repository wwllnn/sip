import { Component, OnInit, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { SupabaseService } from '../../services/supabase.service';
import { AuthService } from '../../services/auth.service';
import { FallbackImageDirective } from '../../directives/fallback-image.directive';
import { ReviewCardComponent } from '../../components/review-card/review-card.component';

interface Review {
  id: number;
  rating: number;
  caption: string | null;
  created_at: string;
  item_id: number;
  price?: number | null; 
  image_url?: string | null;
  menu_items: {
    name: string;
    image_url: string | null;
    price?: number | null;
    cafes: {
      name: string;
    };
  };
  profiles: {
    username: string;
    display_name?: string;
    avatar_url: string | null;
  };
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, FallbackImageDirective, ReviewCardComponent],
  template: `
    <link href="https://fonts.googleapis.com/css2?family=Patrick+Hand&family=Courier+Prime:wght@400;700&family=VT323&display=swap" rel="stylesheet">

    <div class="min-h-screen bg-[#F2F0E9] text-black font-sans selection:bg-[#FBCFE8] selection:text-black pb-24 bulletin-board relative overflow-x-hidden">
      
      <div class="max-w-4xl mx-auto pt-10 sm:pt-16 px-4 sm:px-6">
        
        <!-- SEARCH HEADER -->
        @if (isSearching()) {
          <div class="mb-8 animate-fade-in-up">
            <button class="flex items-center gap-2 mb-3 text-black text-[10px] font-black uppercase tracking-widest cursor-pointer hover:bg-black hover:text-white border-2 border-black px-2 py-1 w-fit transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] bg-white" routerLink="/" [queryParams]="{}">
              ← Return to Board
            </button>
            <h1 class="text-2xl sm:text-4xl font-black uppercase tracking-tighter text-black leading-[0.8]">
              Archive Search: <span class="bg-[#FF499E] text-white px-3 inline-block shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">{{ currentTerm() }}</span>
            </h1>
          </div>
        }

        <!-- FEED VIEW (Logged In) -->
        @if (!isSearching() && auth.currentUser()) {
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in-up">
            
            <div class="lg:col-span-8 flex flex-col gap-10">
              <div class="border-b-4 border-black pb-3">
                <h2 class="text-4xl font-black uppercase tracking-tighter text-black leading-none">The Feed</h2>
                <p class="text-[9px] font-black uppercase tracking-[0.2em] text-stone-500 mt-1">Live Registry Updates // USA</p>
              </div>

              @if (loading()) {
                <div class="h-48 bg-white border-4 border-black animate-pulse"></div>
              } @else {
                @for (review of recentReviews(); track review.id) {
                  <app-review-card 
                    [review]="review" 
                    [currentUserId]="auth.currentUser()?.id">
                  </app-review-card>
                }
              }
            </div>

            <!-- SIDEBAR -->
            <div class="lg:col-span-4 flex flex-col gap-5">
              <div class="sticky top-24 flex flex-col gap-5">
                <div class="bg-black text-white p-5 border-4 border-black shadow-[6px_6px_0px_0px_#FF499E]">
                  <h3 class="text-2xl font-black uppercase tracking-tighter leading-none">Hot Registry</h3>
                </div>

                <div class="grid grid-cols-1 gap-3">
                  @for (item of items().slice(0, 4); track item.id) {
                    <a [routerLink]="['/item', item.id]" class="group flex items-center gap-3 bg-white border-2 border-black p-2.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all">
                       <div class="w-12 h-12 border-2 border-black bg-stone-100 overflow-hidden shrink-0">
                         <img [src]="item.image_url" appFallback class="w-full h-full object-cover group-hover:scale-110 transition-transform">
                       </div>
                       <div class="overflow-hidden flex flex-col flex-1">
                         <div class="flex justify-between items-start gap-1">
                           <h5 class="font-black uppercase tracking-tight truncate group-hover:text-[#FF499E] transition-colors text-xs">{{ item.name }}</h5>
                           @if (item.price) {
                             <span class="text-[9px] font-black font-receipt shrink-0">{{ item.price | currency }}</span>
                           }
                         </div>
                         <span class="text-[7px] font-black uppercase tracking-widest text-stone-400">{{ item.cafes?.name }}</span>
                       </div>
                    </a>
                  }
                </div>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .bulletin-board { background-color: #F2F0E9; background-image: radial-gradient(circle, #E2E0D9 1.4px, transparent 1.8px); background-size: 14px 14px; }
    .font-handwritten { font-family: 'Patrick Hand', cursive; }
    .font-receipt { font-family: 'Courier Prime', monospace; }
    .font-retro { font-family: 'VT323', monospace; }
    .notecard { 
      background-color: #fff; 
      background-image: repeating-linear-gradient(transparent, transparent 23px, #e2e8f0 23px, #e2e8f0 24px); 
      background-size: 100% 24px; background-position: 0 14px; 
    }
    .receipt-jagged { clip-path: polygon(0 0, 5% 2%, 10% 0, 15% 2%, 20% 0, 25% 2%, 30% 0, 35% 2%, 40% 0, 45% 2%, 50% 0, 55% 2%, 60% 0, 65% 2%, 70% 0, 75% 2%, 80% 0, 85% 2%, 90% 0, 95% 2%, 100% 0, 100% 100%, 95% 98%, 90% 100%, 85% 98%, 80% 100%, 75% 98%, 70% 100%, 65% 98%, 60% 100%, 55% 98%, 50% 100%, 45% 98%, 40% 100%, 35% 98%, 30% 100%, 25% 98%, 20% 100%, 15% 98%, 10% 100%, 5% 98%, 0 100%); }
    @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .animate-fade-in-up { animation: fadeInUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeComponent implements OnInit {
  private supabase = inject(SupabaseService);
  private route = inject(ActivatedRoute);
  public auth = inject(AuthService);
  
  items = signal<any[]>([]);
  recentReviews = signal<Review[]>([]);
  loading = signal(true);
  
  isSearching = signal(false);
  currentTerm = signal('');
  currentType = signal<'items' | 'users'>('items');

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

    this.route.queryParams.subscribe(async params => {
      this.loading.set(true);
      const term = params['q'];
      const type = params['type'] || 'items';
      this.currentType.set(type);

      if (term || type === 'users') {
        this.isSearching.set(true);
        this.currentTerm.set(term || '');
        try {
          if (type === 'users') {
            await this.supabase.searchUsers(term);
            this.items.set([]); 
          } else {
            const results = await this.supabase.searchMenuItems(term);
            this.items.set(results || []);
          }
        } catch (err) { console.error('Search Failure:', err); }
      } else {
        this.isSearching.set(false);
        try {
          const trending = await this.supabase.getTrendingItems();
          this.items.set(trending || []);
          if (this.auth.currentUser()) { await this.fetchRecentReviews(); }
        } catch (err) { console.error('Trending Failure:', err); }
      }
      this.loading.set(false);
    });
  }

  async fetchRecentReviews() {
    try {
      const reviews = await this.supabase.getRecentReviews(); 
      this.recentReviews.set(reviews as unknown as Review[] || []);
    } catch (err) { console.error('Feed Retrieval Failure:', err); }
  }
}