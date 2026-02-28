import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { SupabaseService } from '../../services/supabase.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="max-w-7xl mx-auto px-6 py-16 sm:py-24 font-noto">
      
      <!-- HERO (Visible only when NOT searching) -->
      @if (!isSearching()) {
        <div class="mb-24 animate-fade-in">
          <div class="inline-flex items-center gap-3 px-3 py-1 rounded-full bg-stone-100 text-stone-600 text-[10px] font-bold uppercase tracking-[0.2em] mb-8 border border-stone-200">
            <span class="w-1.5 h-1.5 rounded-full bg-stone-400"></span>
            Vol. 2026 No. 01
          </div>
          <h1 class="text-6xl sm:text-8xl font-bold tracking-tighter text-zinc-900 mb-10 leading-[0.95]">
            Sip globally,<br>
            <span class="italic font-normal text-stone-400">crave locally.</span>
          </h1>
          <p class="text-xl sm:text-2xl text-stone-500 max-w-2xl leading-relaxed font-light italic">
            Discovering the nuances of bubble tea culture across America.
            A community-driven anthology of the country's best pours.
          </p>
        </div>
      } 
      
      <!-- SEARCH HEADER (Visible only when searching) -->
      @else {
        <div class="mb-12 animate-fade-in">
          <div class="flex items-center gap-2 mb-4 text-stone-400 text-sm italic cursor-pointer hover:text-zinc-900 transition-colors" routerLink="/" [queryParams]="{}">
            <span>← Back to Trending</span>
          </div>
          <h1 class="text-4xl font-bold tracking-tight text-zinc-900">
            Results for "<span class="italic text-stone-500">{{ currentTerm() }}</span>"
            @if(currentCity()) { <span class="text-stone-400 text-2xl ml-2">in {{ currentCity() }}</span> }
          </h1>
        </div>
      }

      <!-- RESULTS GRID -->
      <div class="flex flex-col gap-12">
        <div class="flex items-end justify-between border-b border-stone-200 pb-6">
          <h2 class="text-3xl font-bold tracking-tight text-zinc-900">
            {{ isSearching() ? 'Search Results' : 'Trending This Week' }}
          </h2>
          <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-stone-400">
            {{ items().length }} Selections
          </span>
        </div>

        @if (loading()) {
          <!-- Loading Skeleton (4 columns) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            @for (i of [1,2,3,4]; track i) {
              <div class="flex flex-col gap-6">
                <div class="aspect-[4/5] bg-stone-100 rounded-sm animate-pulse"></div>
                <div class="h-6 bg-stone-100 w-2/3 animate-pulse"></div>
              </div>
            }
          </div>
        } @else {
          <!-- Items Grid (4 columns) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            @for (item of items(); track item.id) {
              <div class="group flex flex-col gap-6 cursor-pointer" [routerLink]="['/cafe', item.cafe_id]">
                
                <!-- Image -->
                <div class="relative aspect-[4/5] overflow-hidden bg-stone-100 group-hover:shadow-2xl group-hover:shadow-stone-900/10 transition-all duration-700">
                  <img [src]="item.image_url" [alt]="item.name" class="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105">
                  <div class="absolute inset-0 bg-stone-900/0 group-hover:bg-stone-900/5 transition-colors duration-700"></div>
                  
                  <div class="absolute top-6 left-6">
                    <span class="px-3 py-1.5 bg-white text-[10px] font-bold uppercase tracking-widest text-zinc-900 shadow-sm">
                      {{ item.cafes?.name }}
                    </span>
                  </div>
                  <div class="absolute bottom-6 right-6">
                     <span class="text-white font-bold text-xl drop-shadow-sm">{{ item.price }}</span>
                  </div>
                </div>

                <!-- Info -->
                <div class="flex flex-col gap-3">
                  <h3 class="text-xl font-bold text-zinc-900 group-hover:text-stone-500 transition-colors">{{ item.name }}</h3>
                  <div class="flex flex-wrap gap-2">
                    @for (tag of item.tags; track tag) {
                      <span class="text-[10px] uppercase tracking-widest font-semibold text-stone-400 italic">#{{ tag }}</span>
                    }
                  </div>
                </div>
              </div>
            }
            
            @if (items().length === 0) {
              <div class="col-span-full py-20 text-center border border-dashed border-stone-200">
                <p class="text-xl text-stone-400 italic">No records found in the archive matching your criteria.</p>
                <button class="mt-4 text-[11px] font-bold uppercase tracking-widest border-b border-zinc-900 pb-1" routerLink="/" [queryParams]="{}">Clear Filters</button>
              </div>
            }
          </div>
        }
      </div>
      
      <!-- Footer Teasers (Only on Home) -->
      @if (!isSearching()) {
        <div class="mt-32 pt-16 border-t border-stone-200 grid grid-cols-1 md:grid-cols-2 gap-12">
           <div class="p-12 bg-stone-900 text-stone-50 flex flex-col justify-between aspect-square md:aspect-video rounded-sm shadow-xl">
              <h4 class="text-4xl font-bold tracking-tighter leading-none">The National Map</h4>
              <p class="text-stone-400 max-w-xs font-light italic">Explore curated locations across the 50 states.</p>
              <button class="w-fit text-[11px] font-bold uppercase tracking-[0.3em] border-b border-stone-50 pb-1 hover:text-stone-200 hover:border-stone-200 transition-colors">Open Directory</button>
           </div>
           <div class="p-12 bg-stone-100 text-stone-900 flex flex-col justify-between aspect-square md:aspect-video rounded-sm border border-stone-200">
              <h4 class="text-4xl font-bold tracking-tighter leading-none">Become a Reviewer</h4>
              <p class="text-stone-500 max-w-xs font-light italic">Share your tasting notes with the community.</p>
              <button class="w-fit text-[11px] font-bold uppercase tracking-[0.3em] border-b border-stone-900 pb-1 hover:text-stone-600 hover:border-stone-600 transition-colors">Join the Registry</button>
           </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; font-family: "Noto Serif", serif; }
    .animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class HomeComponent implements OnInit {
  private supabase = inject(SupabaseService);
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);
  
  items = signal<any[]>([]);
  loading = signal(true);
  
  isSearching = signal(false);
  currentTerm = signal('');
  currentCity = signal('');

  async ngOnInit() {

    this.route.queryParams.subscribe(async params => {
      this.loading.set(true);
      
      const term = params['q'];
      const city = params['city'];

      if (term || city) {
        this.isSearching.set(true);
        this.currentTerm.set(term || '');
        this.currentCity.set(city || '');
        
        try {
          const results = await this.supabase.searchMenuItems(term, city);
          this.items.set(results || []);
        } catch (err) {
          console.error('Search failed:', err);
        }
      } else {
        this.isSearching.set(false);
        try {
          const trending = await this.supabase.getTrendingItems();
          this.items.set(trending || []);
        } catch (err) {
          console.error('Trending fetch failed:', err);
        }
      }
      this.loading.set(false);
    });
  }
}