import { Component, input, output, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { supabase } from '../../supabase.client';
import { FallbackImageDirective } from '../../directives/fallback-image.directive';

@Component({
  selector: 'app-follows-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, FallbackImageDirective],
  template: `
    <div class="fixed inset-0 z-[110] flex items-center justify-center px-4">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-stone-900/60 backdrop-blur-sm transition-opacity" (click)="close.emit()"></div>
      
      <!-- Modal Content -->
      <div class="relative bg-white w-full max-w-md p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] border-4 border-black animate-slide-up flex flex-col max-h-[85vh]">
        
        <!-- Header -->
        <div class="flex items-center justify-between mb-6 border-b-4 border-black pb-4 shrink-0">
          <h2 class="text-3xl font-black uppercase tracking-tighter text-black">
            {{ type() === 'followers' ? 'Followers' : 'Following' }}
          </h2>
          <button type="button" (click)="close.emit()" class="p-1 hover:bg-black hover:text-white transition-colors border-2 border-transparent hover:border-black">
            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <!-- Search Bar -->
        <div class="mb-6 shrink-0">
          <input 
            type="text" 
            [(ngModel)]="searchTerm" 
            (input)="onSearch()"
            [placeholder]="'Search ' + (type() === 'followers' ? 'followers' : 'following') + '...'" 
            class="w-full bg-stone-50 border-2 border-black px-4 py-3 text-sm font-bold outline-none focus:bg-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] uppercase placeholder-stone-400"
          >
        </div>

        <!-- Scrollable List -->
        <div 
          class="flex-1 overflow-y-auto custom-scrollbar pr-2 flex flex-col gap-4 min-h-0"
          (scroll)="onScroll($event)"
        >
          @for (user of users(); track user.id) {
            <a 
              [routerLink]="['/user', user.username]" 
              (click)="close.emit()"
              class="group flex items-center justify-between p-3 bg-white border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
            >
              <div class="flex items-center gap-4 overflow-hidden">
                <!-- Avatar -->
                <div class="w-12 h-12 border-2 border-black bg-stone-100 shrink-0 overflow-hidden rotate-[-2deg]">
                  <img 
                    [src]="user.avatar_url || 'https://ui-avatars.com/api/?name=' + user.username" 
                    appFallback 
                    class="w-full h-full object-cover bg-white"
                  >
                </div>
                <!-- Identity -->
                <div class="flex flex-col truncate">
                  <span class="font-black text-sm uppercase tracking-tight truncate group-hover:text-stone-500 transition-colors">
                    {{ user.display_name || user.username }}
                  </span>
                  <span class="text-[10px] font-bold text-stone-400 uppercase tracking-widest truncate">
                    @{{ user.username }}
                  </span>
                </div>
              </div>
              <span class="text-xl font-black opacity-0 group-hover:opacity-100 transition-opacity ml-2 shrink-0">→</span>
            </a>
          }

          <!-- Empty States & Loaders -->
          @if (loading() && users().length === 0) {
            <div class="py-10 flex justify-center">
              <div class="w-8 h-8 border-4 border-black border-t-transparent animate-spin"></div>
            </div>
          } @else if (users().length === 0) {
            <div class="py-10 text-center border-2 border-dashed border-stone-300">
              <p class="text-xs font-black uppercase tracking-widest text-stone-400">No matching curators found.</p>
            </div>
          }

          @if (loading() && users().length > 0) {
            <div class="py-4 flex justify-center">
              <div class="w-5 h-5 border-4 border-black border-t-transparent animate-spin"></div>
            </div>
          }
        </div>

      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .custom-scrollbar::-webkit-scrollbar { width: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: #f5f5f4; border: 1px solid #000; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #000; }
    @keyframes slideUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
    .animate-slide-up { animation: slideUp 0.3s ease-out forwards; }
  `]
})
export class FollowsModalComponent implements OnInit {
  profileId = input.required<string>();
  type = input.required<'followers' | 'following'>();
  close = output<void>();

  users = signal<any[]>([]);
  loading = signal(false);
  searchTerm = signal('');
  
  // Pagination State
  hasMore = signal(true);
  offset = 0;
  readonly limit = 20;

  private searchTimeout: any;

  ngOnInit() {
    this.loadUsers(true);
  }

  // Debounce search so we don't query the DB on every single keystroke
  onSearch() {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.loadUsers(true);
    }, 400);
  }

  async loadUsers(reset = false) {
    if (reset) {
      this.offset = 0;
      this.users.set([]);
      this.hasMore.set(true);
    }

    if (this.loading() || !this.hasMore()) return;
    this.loading.set(true);

    try {
      // Determine direction of the relationship join based on modal type
      const relation = this.type() === 'followers' ? 'follower_id' : 'following_id';
      const matchCol = this.type() === 'followers' ? 'following_id' : 'follower_id';

      let query = supabase
        .from('follows' as any)
        .select(`
          created_at,
          profiles!${relation}!inner (
            id, username, display_name, avatar_url
          )
        `)
        .eq(matchCol, this.profileId())
        .order('created_at', { ascending: false })
        .range(this.offset, this.offset + this.limit - 1);

      // Apply search filter if typed
      if (this.searchTerm().trim()) {
        const term = `%${this.searchTerm().trim()}%`;
        // Safely filter against the joined profiles table
        query = query.or(`username.ilike.${term},display_name.ilike.${term}`, { foreignTable: 'profiles' });
      }

      const { data, error } = await query;
      if (error) throw error;

      if (data) {
        // Map the deeply nested profiles object to a flat array for the UI
        const fetchedUsers = data.map((row: any) => row.profiles);
        this.users.update(prev => [...prev, ...fetchedUsers]);
        this.offset += this.limit;
        
        // If we received fewer items than the limit, we hit the end of the list
        if (fetchedUsers.length < this.limit) {
          this.hasMore.set(false);
        }
      }
    } catch (err) {
      console.error('Failed to load follows:', err);
    } finally {
      this.loading.set(false);
    }
  }

  onScroll(event: any) {
    const element = event.target;
    // Trigger loadMore when user scrolls within 50px of the bottom
    if (element.scrollHeight - element.scrollTop <= element.clientHeight + 50) {
      this.loadUsers();
    }
  }
}