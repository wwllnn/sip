import { Component, input, output, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { supabase } from '../../supabase.client';

interface FavoriteItem {
  id: number;
  name: string;
  image_url: string;
  cafes: { name: string };
}

@Component({
  selector: 'app-edit-favs-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fixed inset-0 z-[100] flex items-center justify-center px-4 font-sans">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-stone-900/60 backdrop-blur-sm transition-opacity" (click)="close.emit()"></div>
      
      <!-- Modal Container -->
      <div class="relative bg-white w-full max-w-lg p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] border-4 border-black animate-slide-up max-h-[90vh] overflow-y-auto relative rotate-[-0.5deg]">
        <!-- Top Tape Decor -->
        <div class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-8 bg-black/10 border-2 border-black border-dashed rotate-2 z-[-1]"></div>

        <div class="text-center mb-8">
          <h2 class="text-3xl font-black uppercase tracking-tighter text-black leading-none">Record Obsessions</h2>
          <p class="text-stone-500 text-[10px] font-black uppercase tracking-widest mt-2">Archive your top 3 definitive pours.</p>
        </div>

        <form (ngSubmit)="saveFavChanges()" class="flex flex-col gap-6">
          <div class="flex flex-col gap-3">
            
            <!-- Selected List -->
            <div class="flex flex-col gap-3">
              @for (fav of selectedFavs(); track fav.id; let i = $index) {
                <div class="flex items-center justify-between p-4 bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] group hover:-translate-y-0.5 transition-all">
                  <div class="flex items-center gap-4 overflow-hidden">
                     <span class="bg-[#FF499E] text-black border-2 border-black w-6 h-6 flex items-center justify-center text-[10px] font-black shrink-0 shadow-[2px_2px_0px_0px_#000]">
                       {{ i + 1 }}
                     </span>
                     <div class="flex flex-col leading-tight overflow-hidden">
                       <span class="text-sm font-black uppercase tracking-tight truncate">{{ fav.name }}</span>
                       <span class="text-[9px] font-bold text-stone-400 uppercase tracking-widest truncate">At {{ fav.cafes?.name }}</span>
                     </div>
                  </div>
                  <button type="button" (click)="removeFavorite(i)" class="p-1.5 text-stone-300 hover:text-red-500 transition-colors">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                  </button>
                </div>
              }
              
              <!-- Empty slots visualization -->
              @for (empty of [].constructor(3 - selectedFavs().length); track $index) {
                <div class="border-2 border-black border-dashed p-4 flex items-center gap-4 opacity-20 italic">
                  <span class="w-6 h-6 border-2 border-black rounded-full flex items-center justify-center text-[10px] font-black tracking-widest">?</span>
                  <span class="text-[10px] font-black uppercase tracking-widest">Awaiting Entry...</span>
                </div>
              }
            </div>

            <!-- Search Interface -->
            @if (selectedFavs().length < 3) {
              <div class="flex flex-col mt-4">
                <div class="flex relative shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <input 
                    type="text" 
                    [(ngModel)]="favSearch" 
                    (input)="hasSearched.set(false)"
                    (keydown.enter)="$event.preventDefault(); searchFavorites()"
                    name="favSearch" 
                    placeholder="Search the national index..." 
                    class="w-full bg-stone-50 border-2 border-black px-4 py-3 text-sm font-bold outline-none focus:bg-white transition-all placeholder-stone-300"
                  >
                  <button type="button" (click)="searchFavorites()" class="px-5 bg-black text-white border-2 border-black border-l-0 hover:bg-[#FF499E] hover:text-black transition-colors flex items-center justify-center">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </button>
                </div>

                <!-- Results Overlay -->
                @if (favResults().length > 0) {
                  <div class="mt-2 bg-white border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] max-h-56 overflow-y-auto flex flex-col z-10">
                    @for (item of favResults(); track item.id) {
                      <div (click)="selectFavorite(item)" class="px-4 py-3 hover:bg-[#FBCFE8] cursor-pointer border-b-2 border-black last:border-b-0 flex justify-between items-center group">
                        <span class="text-xs font-black uppercase tracking-tight group-hover:translate-x-1 transition-transform">{{ item.name }}</span>
                        <span class="text-[9px] font-black uppercase tracking-widest text-stone-400 group-hover:text-black">{{ item.cafes.name }}</span>
                      </div>
                    }
                  </div>
                } @else if (hasSearched() && favSearch().length > 0) {
                  <div class="mt-2 p-4 bg-stone-50 border-2 border-black border-dashed text-center">
                    <span class="text-[10px] font-black uppercase tracking-widest text-stone-500">No matching records found.</span>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Actions -->
          <div class="flex gap-4 mt-4">
            <button type="button" (click)="close.emit()" class="flex-1 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-stone-400 hover:text-black transition-all border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]">
              Cancel
            </button>
            <button type="submit" [disabled]="loading() || selectedFavs().length === 0" class="flex-1 bg-black text-white py-3 text-[10px] font-black uppercase tracking-[0.2em] border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all disabled:opacity-30 disabled:translate-0 disabled:shadow-none">
              {{ loading() ? 'Updating...' : 'Confirm Entry' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    @keyframes slideUp { 
      from { opacity: 0; transform: translateY(15px) rotate(-1deg); } 
      to { opacity: 1; transform: translateY(0) rotate(-0.5deg); } 
    }
    .animate-slide-up { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  `]
})
export class EditFavsModalComponent implements OnInit {
  username = input.required<string>();
  initialFavs = input.required<FavoriteItem[]>();

  close = output<void>();
  saved = output<void>();

  private auth = inject(AuthService);

  favSearch = signal('');
  favResults = signal<FavoriteItem[]>([]);
  selectedFavs = signal<FavoriteItem[]>([]);
  hasSearched = signal(false);
  loading = signal(false);

  ngOnInit() {
    this.selectedFavs.set([...this.initialFavs()]);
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
        username: this.username(), 
        fav_1_id: favs[0]?.id || null,
        fav_2_id: favs[1]?.id || null,
        fav_3_id: favs[2]?.id || null,
      } as any); 

      this.saved.emit();
    } catch (err: any) {
      alert('Failed to update favorites: ' + (err.message || JSON.stringify(err)));
      console.error(err);
    } finally {
      this.loading.set(false);
    }
  }
}