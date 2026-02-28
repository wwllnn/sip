import { Component, OnInit, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SupabaseService } from '../../services/supabase.service';
import { AuthService } from '../../services/auth.service';

/**
 * CAFE COMPONENT
 * Displays the detailed editorial profile for a specific boba brand.
 * Fetches data from the SupabaseService using the 'id' route parameter.
 */
@Component({
  selector: 'app-cafe',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="font-noto min-h-screen bg-[#FCFAF7] selection:bg-stone-200 relative">
      
      <!-- Loading State -->
      @if (loading()) {
        <div class="h-screen flex items-center justify-center">
          <div class="flex flex-col items-center gap-4">
            <span class="text-stone-400 italic animate-pulse tracking-widest uppercase text-[10px] font-bold">
              Consulting the archives...
            </span>
          </div>
        </div>
      } 
      
      <!-- Content State -->
      @else if (cafe()) {
        <!-- Immersive Editorial Header -->
        <header class="relative h-[65vh] overflow-hidden bg-stone-900">
          <img [src]="cafe().cover_image" [alt]="cafe().name" class="w-full h-full object-cover opacity-60 scale-105">
          <div class="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/80"></div>
          
          <div class="absolute bottom-0 left-0 w-full p-8 sm:p-24">
            <div class="max-w-7xl mx-auto">
              <!-- Breadcrumbs -->
              <div class="flex items-center gap-4 text-stone-300 text-[10px] font-bold uppercase tracking-[0.3em] mb-8">
                <a routerLink="/" class="px-2 py-0.5 border border-stone-500 rounded-sm hover:text-white transition-colors">Directory</a>
                <span>/</span>
                <span class="text-white">Brand Collection</span>
              </div>
              
              <!-- Brand Title -->
              <h1 class="text-6xl sm:text-8xl font-bold tracking-tighter text-white mb-8 leading-none">
                {{ cafe().name }}
              </h1>
              
              <!-- Brand Summary -->
              <p class="text-stone-200 text-xl sm:text-2xl italic font-light max-w-2xl leading-relaxed">
                {{ cafe().description }}
              </p>
            </div>
          </div>
        </header>

        <!-- Main Body -->
        <main class="max-w-7xl mx-auto px-6 py-24 sm:py-32">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-16">
            
            <!-- Sidebar: Brand Context & Availability -->
            <aside class="lg:col-span-4 border-t border-stone-200 pt-12">
              <h2 class="text-[11px] font-bold uppercase tracking-[0.3em] text-stone-400 mb-8 font-noto">Brand Ethos</h2>
              <div class="flex flex-col gap-10">
                <p class="text-stone-600 leading-relaxed text-lg italic">
                  As a cornerstone of the regional boba landscape, {{ cafe().name }} marries 
                  traditional craftsmanship with a sophisticated, editorial approach to beverage design.
                </p>
                
                <!-- Availability Metadata -->
                <div class="space-y-6">
                   <div class="p-8 bg-stone-100 rounded-sm border border-stone-200 shadow-sm">
                      <span class="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-3">Availability</span>
                      <span class="text-zinc-900 font-bold block mb-1 uppercase tracking-tight">National Reach</span>
                      <p class="text-sm text-stone-500 italic font-light">Available in select boutiques nationwide.</p>
                   </div>
                   
                   <div class="p-8 bg-zinc-900 text-stone-100 rounded-sm">
                      <span class="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-3">Community Choice</span>
                      <p class="text-sm font-light italic text-stone-300">"The textures here are unparalleled in the current market."</p>
                   </div>
                </div>
              </div>
            </aside>

            <!-- Main Column: Signature Menu -->
            <div class="lg:col-span-8">
              <div class="flex items-end justify-between border-b border-stone-200 pb-8 mb-16">
                <h2 class="text-4xl font-bold tracking-tight text-zinc-900">The Signature Menu</h2>
                <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-stone-400">
                  {{ cafe().menu_items?.length || 0 }} Curated Selections
                </span>
              </div>

              <!-- Menu Item Grid (Clickable) -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-20">
                @for (item of cafe().menu_items; track item.id) {
                  <a [routerLink]="['/item', item.id]" class="group flex flex-col gap-6 cursor-pointer block">
                    
                    <!-- Item Imagery -->
                    <div class="relative aspect-[4/5] overflow-hidden bg-stone-100 shadow-sm transition-all duration-700 group-hover:shadow-xl group-hover:shadow-stone-900/10">
                      <img [src]="item.image_url" [alt]="item.name" class="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105">
                      <div class="absolute inset-0 bg-stone-900/0 group-hover:bg-stone-900/10 transition-colors"></div>
                      
                      <!-- Price Overlay -->
                      <div class="absolute bottom-6 right-6">
                         <span class="text-white font-bold text-2xl drop-shadow-sm">{{ item.price }}</span>
                      </div>
                    </div>

                    <!-- Item Metadata -->
                    <div class="flex flex-col gap-4">
                      <h3 class="text-3xl font-bold text-zinc-900 leading-tight group-hover:text-stone-500 transition-colors">
                        {{ item.name }}
                      </h3>
                      
                      <div class="flex flex-wrap gap-3">
                        @for (tag of item.tags; track tag) {
                          <span class="text-[12px] uppercase tracking-widest font-semibold text-stone-400 italic">
                            #{{ tag }}
                          </span>
                        }
                      </div>
                      
                      <span class="mt-2 text-[10px] font-bold uppercase tracking-widest text-stone-400 group-hover:text-zinc-900 transition-colors flex items-center gap-2">
                        View Tasting Notes <svg class="w-3 h-3 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                      </span>
                    </div>
                  </a>
                }
              </div>
            </div>
          </div>
        </main>
      }

      <!-- Error State -->
      @else {
        <div class="h-screen flex flex-col items-center justify-center text-center p-6">
          <h2 class="text-2xl font-bold text-zinc-900 mb-4 tracking-tighter">Archive Not Found</h2>
          <p class="text-stone-500 italic mb-8">The requested collection could not be retrieved from the database.</p>
          <a routerLink="/" class="text-[11px] font-bold uppercase tracking-widest border-b border-zinc-900 pb-1">Return to Feed</a>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; font-family: "Noto Serif", serif; }
    .font-noto { font-family: "Noto Serif", serif; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CafeComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private supabaseService = inject(SupabaseService);
  public auth = inject(AuthService);

  cafe = signal<any>(null);
  loading = signal(true);

  async ngOnInit() {
    await this.auth.ensureSessionRestored();
    
    const idParam = this.route.snapshot.paramMap.get('id');
    
    if (idParam) {
      this.loading.set(true);
      try {
        const id = Number(idParam);
        if (!isNaN(id)) {
          const data = await this.supabaseService.getCafeDetails(id);
          this.cafe.set(data);
        } else {
          console.error('Invalid ID format');
        }
      } catch (err) {
        console.error('Editorial Error: Could not fetch cafe details', err);
      } finally {
        this.loading.set(false);
      }
    } else {
      this.loading.set(false);
    }
  }
}