import { Component, OnInit, signal, inject, ChangeDetectionStrategy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { SupabaseService, Review } from '../../services/supabase.service';
import { AuthService } from '../../services/auth.service';
import { FallbackImageDirective } from '../../directives/fallback-image.directive';
import { ReviewCardComponent } from '../../components/review-card/review-card.component';
import { ItemCardComponent } from '../../components/item-card/item-card.component';


@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, FallbackImageDirective, ReviewCardComponent, ItemCardComponent],
  template: `
    <div class="min-h-screen text-black font-sans selection:bg-[#FBCFE8] selection:text-black pb-24 bulletin-board relative overflow-x-hidden">
      
      <div class="max-w-[1600px] mx-auto pt-10 sm:pt-16 px-4 sm:px-6">
        
        <!-- SEARCH HEADER & RESULTS -->
        @if (isSearching()) {
          <div class="max-w-4xl mx-auto mb-8 animate-fade-in-up">
            <button class="flex items-center gap-2 mb-3 text-black text-[10px] font-black uppercase tracking-widest cursor-pointer hover:bg-black hover:text-white border-2 border-black px-2 py-1 w-fit transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] bg-white" routerLink="/" [queryParams]="{}">
              ← Return to Board
            </button>
            <h1 class="text-2xl sm:text-4xl font-black uppercase tracking-tighter text-black leading-[0.8]">
              Archive Search: <span class="bg-[#FF499E] text-white px-3 inline-block shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">{{ currentTerm() }}</span>
            </h1> 
          </div>

          <!-- SEARCH RESULTS -->
          <div class="max-w-4xl mx-auto mb-20 animate-fade-in-up" style="animation-delay: 0.1s;">
            @if (loading()) {
              <div class="py-20 flex justify-center">
                <div class="w-12 h-12 border-4 border-black border-t-[#FF499E] animate-spin"></div>
              </div>
            } @else if (items().length > 0) {
              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                @for (item of items(); track item.id) {
                  
                  <!-- ITEM CARD -->
                  @if (currentType() === 'items') {
                    <app-item-card [item]="item"></app-item-card>
                  } 
                  
                  <!-- USER CARD -->
                  @else {
                    <a [routerLink]="['/user', item.username]" class="bg-white border-2 border-black p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center gap-4 group">
                      <div class="w-16 h-16 border-2 border-black bg-stone-100 overflow-hidden shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rotate-[-3deg] group-hover:rotate-0 transition-transform">
                        <img [src]="item.avatar_url || 'https://ui-avatars.com/api/?name=' + item.username" appFallback class="w-full h-full object-cover">
                      </div>
                      <div class="flex flex-col overflow-hidden leading-tight">
                        <h3 class="font-black uppercase tracking-tight text-lg group-hover:text-[#FF499E] transition-colors truncate">{{ item.display_name || item.username }}</h3>
                        <p class="text-[10px] font-black uppercase tracking-widest text-stone-400 truncate">{{ '@' + item.username }}</p>
                      </div>
                    </a>
                  }
                }
              </div>
            } @else {
              <!-- EMPTY STATE -->
              <div class="py-20 text-center bg-white border-4 border-black border-dashed shadow-[10px_10px_0px_0px_rgba(0,0,0,0.05)]">
                <span class="text-5xl font-black uppercase tracking-tighter opacity-10 block mb-2">Void Entry</span>
                <p class="text-stone-500 font-bold uppercase tracking-widest text-sm">No {{ currentType() === 'items' ? 'records' : 'curators' }} found matching that query.</p>
              </div>
            }
          </div>
        }

        <!-- LOGGED OUT HERO VIEW  -->
        @if (!isSearching() && !auth.currentUser() && !loading()) {
          <div class="relative pt-10 pb-24 animate-fade-in-up">
            
            <!-- Marquee Background Tape (Diagonal) -->
            <div class="absolute top-20 left-1/2 -translate-x-1/2 w-[120vw] bg-black border-y-4 border-black rotate-[-2deg] z-0 shadow-[10px_10px_0_0_#FF499E]">
              <div class="flex w-[200%] animate-marquee py-3">
                <span class="text-2xl font-black uppercase tracking-[0.3em] text-white whitespace-nowrap">
                  BOBA // TEA // COFFEE // MATCHA // BOBA  // TEA // COFFEE // MATCHA // 
                </span>
              </div>
            </div>

            <!-- Secondary Marquee Tape -->
            <div class="absolute top-44 left-1/2 -translate-x-1/2 w-[120vw] bg-yellow-400 border-y-4 border-black rotate-[3deg] z-0 shadow-[6px_6px_0_0_rgba(0,0,0,1)]">
              <div class="flex w-[200%] animate-marquee-reverse py-2">
                <span class="text-lg font-black uppercase tracking-[0.3em] text-black whitespace-nowrap">
                  DOCUMENT EVERY POUR // LOG YOUR FAVORITES // RANK LOCAL SPOTS // DOCUMENT EVERY POUR // LOG YOUR FAVORITES // RANK LOCAL SPOTS // 
                </span>
              </div>
            </div>

            <!-- Giant Hero Text -->
            <div class="relative z-10 text-center mt-28 sm:mt-40 mb-32">
              <h1 class="text-6xl sm:text-8xl md:text-[9rem] font-black uppercase tracking-tighter leading-[0.85] text-white outline-text drop-shadow-[10px_10px_0_#000] hover:text-[#FF499E] transition-colors duration-500 cursor-default">
                Sip.<br>Record.<br>Repeat.
              </h1>
              <p class="mt-12 text-lg sm:text-xl font-bold bg-white border-4 border-black px-8 py-4 inline-block shadow-[6px_6px_0_0_#000] rotate-[-1deg] hover:scale-105 hover:rotate-[1deg] transition-all">
                The Best Boba Archive.
              </p>
            </div>

            <!-- Trending Grid (Floating Scatter Effect) -->
            <div class="relative z-10 max-w-6xl mx-auto mb-32">
              <div class="flex items-end justify-between border-b-8 border-black pb-2 mb-12 px-2">
                <h2 class="text-4xl sm:text-6xl font-black uppercase tracking-tighter leading-none">Global Top 4</h2>
                <span class="text-[10px] sm:text-xs font-black uppercase tracking-widest text-stone-500 hidden sm:block bg-stone-200 px-3 py-1 border-2 border-stone-300">Highest Rated Pours</span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 px-2">
                @for (item of items().slice(0, 4); track item.id; let i = $index) {
                  <!-- Each card floats with a staggered delay and alternating rotation -->
                  <div class="animate-float hover:scale-105 hover:z-20 transition-all duration-300 {{ i % 2 === 1 ? 'mt-0 lg:mt-16' : '' }} {{ i === 0 || i === 3 ? 'rotate-[-3deg]' : 'rotate-[3deg]' }}" 
                       [style.animation-delay.ms]="i * 300">
                    <app-item-card [item]="item" fallbackCafeName="Unknown Cafe"></app-item-card>
                  </div>
                }
              </div>
            </div>

            <!-- Brutalist Call To Action -->
            <div class="relative z-10 max-w-3xl mx-auto text-center bg-black text-white p-10 sm:p-14 border-4 border-black shadow-[15px_15px_0_0_#FBCFE8] rotate-[1deg]">
              <!-- Spinning Star Decor -->
              <div class="absolute -top-6 -right-6 w-14 h-14 bg-yellow-400 border-4 border-black rounded-full flex items-center justify-center animate-spin-slow shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
                <span class="text-black font-black text-2xl">★</span>
              </div>
              
              <h2 class="text-4xl sm:text-5xl font-black uppercase tracking-tighter mb-4">Establish Identity</h2>
              <p class="font-bold text-stone-400 text-lg sm:text-xl italic mb-10 leading-relaxed max-w-xl mx-auto">
                Start building your profile and share your favorite drinks.
              </p>
              
              <!-- Scrolls smoothly to the top nav where the login button lives -->
              <button onclick="window.scrollTo({top: 0, behavior: 'smooth'})" class="bg-[#FF499E] text-black w-full sm:w-auto px-10 py-5 text-sm sm:text-base font-black uppercase tracking-[0.2em] border-4 border-black hover:bg-white hover:text-black transition-all shadow-[6px_6px_0_0_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none">
                Join the community ↗
              </button>
            </div>

          </div>
        }

        <!-- FEED VIEW (Logged In) -->
        @if (!isSearching() && auth.currentUser()) {
          <div class="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in-up">
            
            <div class="lg:col-span-8 flex flex-col gap-10">
              <div class="border-b-4 border-black pb-3 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 class="text-4xl font-black uppercase tracking-tighter text-black leading-none">The Feed</h2>
                  <p class="text-[9px] font-black uppercase tracking-[0.2em] text-stone-500 mt-1">Live Registry Updates // USA</p>
                </div>

                <!-- FEED TOGGLE SWITCH -->
                <div class="flex bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] w-fit shrink-0">
                  <button 
                    (click)="setFeedMode('global')" 
                    class="px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-colors"
                    [class.bg-black]="feedMode() === 'global'" 
                    [class.text-white]="feedMode() === 'global'"
                    [class.hover:bg-stone-100]="feedMode() !== 'global'"
                  >
                    Global
                  </button>
                  <div class="w-[2px] bg-black"></div>
                  <button 
                    (click)="setFeedMode('following')" 
                    class="px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-colors"
                    [class.bg-black]="feedMode() === 'following'" 
                    [class.text-white]="feedMode() === 'following'"
                    [class.hover:bg-stone-100]="feedMode() !== 'following'"
                  >
                    Following
                  </button>
                </div>
              </div>

              @if (loadingFeed()) {
                <div class="h-48 bg-white border-4 border-black animate-pulse shadow-[8px_8px_0px_0px_rgba(0,0,0,0.05)]"></div>
              } @else if (recentReviews().length > 0) {
                @for (review of recentReviews(); track review.id) {
                  <app-review-card 
                    [review]="review" 
                    [currentUserId]="auth.currentUser()?.id">
                  </app-review-card>
                }
                
                <!-- INFINITE SCROLL INDICATORS -->
                @if (loadingMore()) {
                  <div class="py-8 flex justify-center">
                    <div class="w-10 h-10 border-4 border-black border-t-[#FF499E] animate-spin"></div>
                  </div>
                } @else if (!hasMore()) {
                  <div class="py-8 text-center text-[10px] font-black uppercase tracking-widest text-stone-400 border-t-2 border-stone-200 border-dashed">
                    End of Archive
                  </div>
                }

              } @else {
                <!-- EMPTY STATE -->
                <div class="py-16 border-4 border-black border-dashed bg-white text-center shadow-[10px_10px_0px_0px_rgba(0,0,0,0.05)] flex flex-col items-center justify-center">
                  <span class="text-4xl font-black uppercase tracking-tighter opacity-20 leading-none">Archive Quiet</span>
                  <p class="text-[10px] font-bold uppercase tracking-widest text-stone-400 mt-3">
                    {{ feedMode() === 'following' ? "Curators you follow haven't posted recently." : "No recent records found in the directory." }}
                  </p>
                  @if (feedMode() === 'following') {
                    <button (click)="setFeedMode('global')" class="mt-6 text-[9px] font-black bg-black text-white px-4 py-2 uppercase tracking-widest border-2 border-black hover:bg-stone-800 transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      Explore Global Archive
                    </button>
                  }
                </div>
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
    
    .bulletin-board { 
      background-color: #F2F0E9; 
      background-image: radial-gradient(circle, #E2E0D9 1.4px, transparent 1.8px); 
      background-size: 14px 14px; 
    }
    
    .font-handwritten { font-family: 'Patrick Hand', cursive; }
    .font-receipt { font-family: 'Courier Prime', monospace; }
    .font-retro { font-family: 'VT323', monospace; }
    
    .outline-text {
      -webkit-text-stroke: 3px black;
    }
    @media (min-width: 640px) {
      .outline-text { -webkit-text-stroke: 4px black; }
    }
    
    @keyframes fadeInUp { 
      from { opacity: 0; transform: translateY(20px); } 
      to { opacity: 1; transform: translateY(0); } 
    }
    .animate-fade-in-up { animation: fadeInUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    
    /* NEO-BRUTALIST ANIMATIONS */
    @keyframes marquee {
      0% { transform: translateX(120vw); }
      100% { transform: translateX(-100%); }
    }
    .animate-marquee { animation: marquee 25s linear infinite; }
    
    @keyframes marquee-reverse {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(120vw); }
    }
    .animate-marquee-reverse { animation: marquee-reverse 20s linear infinite; }

    @keyframes float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-12px); }
    }
    .animate-float { animation: float 6s ease-in-out infinite; }

    @keyframes spinSlow {
      100% { transform: rotate(360deg); }
    }
    .animate-spin-slow { animation: spinSlow 10s linear infinite; }
  `],
})
export class HomeComponent implements OnInit {
  private supabase = inject(SupabaseService);
  private route = inject(ActivatedRoute);
  public auth = inject(AuthService);
  
  items = signal<any[]>([]);
  recentReviews = signal<Review[]>([]);
  loading = signal(true);
  
  // Feed & Pagination State
  loadingFeed = signal(true);
  loadingMore = signal(false);
  hasMore = signal(true);
  currentPage = signal(0);
  readonly limit = 5;
  
  isSearching = signal(false);
  currentTerm = signal('');
  currentType = signal<'items' | 'users'>('items');
  feedMode = signal<'global' | 'following'>('global');

  @HostListener('window:scroll')
  onScroll() {
    if (this.loadingMore() || !this.hasMore() || this.isSearching() || !this.auth.currentUser() || this.loadingFeed()) return;

    // Calculate distance from bottom of screen
    const pos = (document.documentElement.scrollTop || document.body.scrollTop) + window.innerHeight;
    const max = document.documentElement.scrollHeight;
    
    // Trigger next load if within 400px of the bottom
    if (pos > max - 400) {
      this.fetchRecentReviews(false);
    }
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

  async setFeedMode(mode: 'global' | 'following') {
    if (this.feedMode() === mode) return;
    this.feedMode.set(mode);
    await this.fetchRecentReviews(true);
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
            const results = await this.supabase.searchUsers(term);
            this.items.set(results || []); 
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
          if (this.auth.currentUser()) { 
             await this.fetchRecentReviews(true); 
          } else {
             this.loadingFeed.set(false);
          }
        } catch (err) { console.error('Trending Failure:', err); }
      }
      this.loading.set(false);
    });
  }

  async fetchRecentReviews(reset: boolean = true) {
    if (reset) {
      this.loadingFeed.set(true);
      this.currentPage.set(0);
      this.hasMore.set(true);
      this.recentReviews.set([]);
    } else {
      this.loadingMore.set(true);
    }

    try {
      const offset = this.currentPage() * this.limit;
      let reviews: any[] = [];
      
      if (this.feedMode() === 'following') {
        const user = this.auth.currentUser();
        if (user) {
          reviews = await this.supabase.getFollowingReviews(user.id, this.limit, offset);
        }
      } else {
        reviews = await this.supabase.getRecentReviews(this.limit, offset); 
      }
      
      // If fewer reviews than we asked for, we've hit the end of the DB records
      if (reviews.length < this.limit) {
        this.hasMore.set(false);
      }

      if (reset) {
        this.recentReviews.set(reviews as unknown as Review[] || []);
      } else {
        this.recentReviews.update(prev => [...prev, ...(reviews as unknown as Review[] || [])]);
      }
      
      this.currentPage.update(p => p + 1);

    } catch (err) { 
      console.error('Feed Retrieval Failure:', err); 
    } finally {
      this.loadingFeed.set(false);
      this.loadingMore.set(false);
    }
  }
}