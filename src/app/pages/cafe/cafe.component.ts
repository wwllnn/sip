import { Component, OnInit, signal, computed, inject, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../services/supabase.service';
import { AuthService } from '../../services/auth.service';
import { FallbackImageDirective } from '../../directives/fallback-image.directive';

// --- Type Definitions ---
interface MenuItem {
  id: number;
  name: string;
  image_url: string;
  average_rating: number;
  total_reviews: number;
  tags: string[];
}

interface Cafe {
  id: number;
  name: string;
  description: string;
  cover_image: string;
  menu_items: MenuItem[];
}

/**
 * CAFE COMPONENT
 * Light Beige Bulletin Board Aesthetic.
 * Features square imagery, full text visibility for names/tags, high-density records, and View Transitions.
 */
@Component({
  selector: 'app-cafe',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, FallbackImageDirective],
  template: `
    <div class="min-h-screen bg-[#F2F0E9] text-black font-sans selection:bg-[#FBCFE8] selection:text-black pb-16 bulletin-board relative overflow-x-hidden">
      
      <!-- Loading State -->
      @if (loading()) {
        <div class="h-screen flex items-center justify-center">
          <div class="flex flex-col items-center gap-4">
            <div class="w-10 h-10 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
            <span class="text-stone-400 italic animate-pulse tracking-widest uppercase text-[10px] font-black">Scanning Board...</span>
          </div>
        </div>
      } 
      
      <!-- Content State -->
      @else if (cafe(); as cafeData) {
        
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 relative z-10">
          
          <!-- Breadcrumbs (Pinned Note) -->
          <div class="flex items-center gap-2 mb-8 pl-1">
            <div class="bg-white px-3 py-1.5 border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)] text-[10px] font-black uppercase tracking-widest">
              <a routerLink="/" class="hover:text-stone-500 transition-colors">Directory</a>
              <span class="mx-2 opacity-30">/</span>
              <span>{{ cafeData.name }}</span>
            </div>
          </div>

          <!-- THE MAIN BOARD HEADER -->
          <div class="flex flex-col lg:flex-row gap-6 lg:gap-8 mb-12 animate-fade-in-up">
            
            <!-- Brand Info (The "Main Memo") -->
            <div class="lg:w-7/12 bg-white p-8 sm:p-12 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.05)] border-4 border-black flex flex-col justify-center relative">
              <!-- Silver Pin -->
              <div class="absolute -top-3 left-1/2 -translate-x-1/2 text-stone-300 drop-shadow-md">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="12" cy="12" r="8" fill="#CBD5E1"/>
                  <circle cx="12" cy="12" r="3" fill="white" opacity="0.6"/>
                </svg>
              </div>
              
              <h1 class="text-5xl sm:text-7xl font-black uppercase tracking-tighter text-black mb-6 leading-[0.8] mt-2">
                {{ cafeData.name }}
              </h1>
              
              <div class="bg-[#FAF9F6] border-2 border-black p-6 mb-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.03)]">
                <p class="text-black text-lg sm:text-xl font-bold leading-tight italic">
                  "{{ cafeData.description }}"
                </p>
              </div>

              <div class="flex flex-wrap gap-3 relative z-10">
                <div class="flex items-center gap-2 bg-zinc-900 text-white px-4 py-2 border-2 border-black text-[10px] font-black uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]">
                  National Index
                </div>
                <div class="flex items-center gap-2 bg-yellow-400 px-4 py-2 border-2 border-black text-[10px] font-black text-black uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]">
                   Verified Brand
                </div>
              </div>
            </div>

            <!-- Brand Photo (Square Polaroid Style) -->
            <div class="lg:w-5/12 relative aspect-square overflow-hidden shadow-[10px_10px_0px_0px_rgba(0,0,0,0.05)] border-4 border-black bg-white p-4 group rotate-[1deg]">
               <div class="absolute top-0 right-1/4 w-16 h-6 bg-stone-200/40 backdrop-blur-sm border border-stone-300 rotate-[5deg] z-20"></div>
               <div class="w-full h-full overflow-hidden border-2 border-stone-100 bg-stone-50">
                <img [src]="cafeData.cover_image" appFallback [alt]="cafeData.name" class="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105">
              </div>
            </div>
            
          </div>

          <!-- CATALOG SECTION -->
          <div class="px-1">
            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 relative border-b-4 border-black pb-4">
              <div class="flex items-center gap-4">
                <h2 class="text-3xl font-black uppercase tracking-tighter text-black leading-none">Catalog Records</h2>
                <span class="text-[10px] font-black text-white bg-black border-2 border-black px-2 py-0.5 uppercase tracking-widest shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  {{ cafeData.menu_items?.length || 0 }} Items
                </span>
              </div>
              
              <!-- Sort Controls (Wired to onSortChange) -->
              <div class="flex items-center bg-white border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)] px-4 py-1.5">
                <span class="text-[9px] font-black uppercase tracking-widest text-stone-400 mr-3">Index By:</span>
                <select 
                  [ngModel]="sortBy()" 
                  (ngModelChange)="onSortChange($event)" 
                  class="text-[10px] font-black text-black bg-transparent outline-none cursor-pointer uppercase tracking-widest"
                >
                  <option value="rating">Top Rated</option>
                  <option value="alphabetical">A-Z Order</option>
                </select>
              </div>
            </div>

            <!-- MENU GRID: 4 Columns, Square Imagery, High Density -->
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
              
              @for (item of sortedMenuItems(); track item.id; let i = $index) {
                <a 
                  [routerLink]="['/item', item.id]" 
                  [style.view-transition-name]="'menuitem-' + item.id"
                  class="group flex flex-col cursor-pointer bg-white p-4 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.05)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-300 relative"
                >
                  <!-- Silver Pin -->
                  <div class="absolute -top-1.5 left-1/2 -translate-x-1/2 text-stone-300 drop-shadow-sm z-30 opacity-70">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="8"/></svg>
                  </div>
                  
                  <!-- Square Imagery aspect-square -->
                  <div class="relative aspect-square border-2 border-black overflow-hidden bg-stone-50 mb-4">
                    <img [src]="item.image_url" appFallback [alt]="item.name" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
                    
                    <!-- Scorecard Rating Stamp -->
                    @if (item.total_reviews > 0) {
                      <div class="absolute top-0 right-0 bg-black text-[#FBCFE8] px-3 py-2 border-l-2 border-b-2 border-black flex items-center justify-center z-20">
                        <span class="text-2xl font-black leading-none">{{ item.average_rating }}</span>
                        <span class="text-[8px] font-black uppercase self-end ml-0.5 pb-0.5 opacity-60">/5</span>
                      </div>
                    } @else {
                      <div class="absolute top-0 right-0 bg-black text-white px-2 py-1.5 border-l-2 border-b-2 border-black flex items-center justify-center z-20">
                        <span class="text-[8px] font-black uppercase tracking-widest">NEW</span>
                      </div>
                    }
                  </div>

                  <!-- Details (No truncation, tight spacing) -->
                  <div class="flex flex-col flex-grow px-0.5">
                    <h3 class="text-xl font-black uppercase tracking-tight leading-[1.05] mb-2 group-hover:text-stone-500 transition-colors">
                      {{ item.name }}
                    </h3>
                    
                    <!-- All Tags (Wrapped & Visible) -->
                    <div class="flex flex-wrap gap-1.5 mb-4">
                      @for (tag of item.tags; track tag) {
                        <span class="text-[8px] font-black uppercase tracking-[0.1em] text-stone-500 border border-stone-200 px-1.5 py-0.5 bg-stone-50">
                          #{{ tag }}
                        </span>
                      }
                    </div>

                    <div class="mt-auto pt-3 border-t-2 border-black border-dashed flex items-center justify-between">
                       <span class="text-[9px] font-black uppercase tracking-[0.2em] text-stone-400">
                         {{ item.total_reviews }} Notes
                       </span>
                       <span class="text-xl font-black leading-none group-hover:translate-x-1.5 transition-transform">→</span>
                    </div>
                  </div>
                  
                </a>
              }
            </div>

          </div>
        </div>
      }
      
      <!-- Error State -->
      @else if (!loading() && !cafe()) {
        <div class="h-[70vh] flex flex-col items-center justify-center text-center p-6 relative z-10">
          <div class="bg-white border-4 border-black p-10 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)]">
            <div class="w-16 h-16 bg-stone-100 border-2 border-black flex items-center justify-center mx-auto mb-6 text-stone-400">
               <span class="text-3xl font-black">?</span>
            </div>
            <h2 class="text-3xl font-black uppercase tracking-tighter mb-4 text-zinc-900">Record Not Found</h2>
            <p class="text-stone-500 italic mb-10 max-w-sm font-bold text-lg">The requested archive could not be located on the directory board.</p>
            <a routerLink="/" class="px-8 py-3 bg-black text-white text-[10px] font-black uppercase tracking-[0.2em] border-2 border-black hover:bg-white hover:text-black transition-all shadow-[4px_4px_0px_0px_#000]">Return to Index</a>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    
    .bulletin-board {
      background-color: #F2F0E9;
      background-image: 
        radial-gradient(circle, #E2E0D9 1.1px, transparent 1.6px);
      background-size: 10px 10px;
    }

    @keyframes fadeInUp { 
      from { opacity: 0; transform: translateY(15px); } 
      to { opacity: 1; transform: translateY(0); } 
    }
    .animate-fade-in-up { animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CafeComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private supabaseService = inject(SupabaseService);
  public auth = inject(AuthService);
  
  // 1. Inject ChangeDetectorRef for transitions
  private cdr = inject(ChangeDetectorRef);

  cafe = signal<Cafe | null>(null);
  loading = signal(true);
  
  sortBy = signal<'rating' | 'alphabetical'>('rating');

  sortedMenuItems = computed(() => {
    const currentCafe = this.cafe();
    if (!currentCafe?.menu_items) return [];

    const items = [...currentCafe.menu_items];

    if (this.sortBy() === 'rating') {
      items.sort((a, b) => {
        const ratingDiff = (b.average_rating || 0) - (a.average_rating || 0);
        if (ratingDiff === 0) {
          return a.name.localeCompare(b.name);
        }
        return ratingDiff;
      });
    } else if (this.sortBy() === 'alphabetical') {
      items.sort((a, b) => a.name.localeCompare(b.name));
    }

    return items;
  });

  async ngOnInit() {
    await this.auth.ensureSessionRestored();
    
    this.route.paramMap.subscribe(async params => {
      const idParam = params.get('id');
      if (idParam) {
        this.loading.set(true);
        try {
          const id = Number(idParam);
          if (!isNaN(id)) {
            const data = await this.supabaseService.getCafeDetails(id);
            this.cafe.set(data as Cafe);
          } else {
            console.error('Invalid ID format');
          }
        } catch (err) {
          console.error('Record retrieval failed:', err);
        } finally {
          this.loading.set(false);
        }
      } else {
        this.loading.set(false);
      }
    });
  }

  // 2. Add View Transitions Hook
  onSortChange(newSort: 'rating' | 'alphabetical') {
    if (!(document as any).startViewTransition) {
      this.sortBy.set(newSort);
      return;
    }

    (document as any).startViewTransition(() => {
      this.sortBy.set(newSort);
      this.cdr.detectChanges(); 
    });
  }
}