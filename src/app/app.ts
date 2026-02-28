import { Component, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, Router, NavigationStart, NavigationEnd, NavigationCancel, NavigationError } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from './services/auth.service';
import { LoginModalComponent } from './components/login-modal/login-modal.component';

/**
 * MAIN APP COMPONENT
 * Acts as the application shell.
 * Handles: Global Navigation, Search, Auth State UI, and Router Loading states.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, 
    RouterOutlet, 
    RouterLink, 
    FormsModule,
    LoginModalComponent
  ],
  template: `
    <div class="min-h-screen bg-[#FCFAF7] font-noto text-zinc-900 flex flex-col selection:bg-stone-200 relative">
      
      <!-- GLOBAL LOADING BAR -->
      <!-- Shows if Router is navigating OR Auth is still checking local storage -->
      @if (isLoading() || !auth.initialized()) {
        <div class="fixed top-0 left-0 w-full h-1 z-[100] bg-stone-100 overflow-hidden">
          <div class="h-full bg-zinc-900 animate-progress origin-left"></div>
        </div>
      }

      <!-- LOGIN MODAL -->
      @if (showLoginModal()) {
        <app-login-modal (close)="showLoginModal.set(false)"></app-login-modal>
      }

      <!-- NAVIGATION BAR -->
      <nav class="sticky top-0 z-50 bg-[#FCFAF7]/90 backdrop-blur-xl border-b border-stone-200 px-6 py-4">
        <div class="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 md:gap-0">
          
          <!-- BRAND LOGO -->
          <a routerLink="/" (click)="resetSearch()" class="flex items-center gap-3 group shrink-0 cursor-pointer">
            <div class="w-10 h-10 bg-zinc-900 rounded-lg flex items-center justify-center shadow-lg group-hover:scale-105 transition-all duration-500">
              <span class="text-xl">🧋</span>
            </div>
            <div class="flex flex-col -gap-1">
              <span class="font-bold text-xl tracking-tighter leading-none">Boba<span class="italic font-normal text-stone-500">Spot</span></span>
              <span class="text-[8px] uppercase tracking-[0.4em] text-stone-400 font-bold">National Edition</span>
            </div>
          </a>

          <!-- SEARCH BAR -->
          <div class="flex w-full md:max-w-xl bg-white border border-stone-200 rounded-full px-5 py-2.5 shadow-sm focus-within:ring-4 focus-within:ring-stone-100 focus-within:border-stone-300 transition-all duration-300">
            <!-- City Picker -->
            <div class="flex items-center border-r border-stone-100 pr-4 mr-4 shrink-0 group">
               <svg class="w-4 h-4 text-stone-300 group-focus-within:text-zinc-900 transition-colors mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
               <input 
                 list="national-cities" 
                 [(ngModel)]="searchCity" 
                 (keyup.enter)="triggerSearch()" 
                 class="w-24 md:w-32 bg-transparent text-[11px] font-bold uppercase tracking-widest text-zinc-900 placeholder-stone-300 focus:outline-none" 
                 placeholder="USA"
                >
               <datalist id="national-cities">
                 <option value="USA">All States</option>
                 <option value="Houston"></option>
                 <option value="Dallas"></option>
                 <option value="Austin"></option>
                 <option value="New York"></option>
                 <option value="Los Angeles"></option>
                 <option value="Chicago"></option>
               </datalist>
            </div>
            
            <!-- Term Input -->
            <div class="flex-1 flex items-center">
              <input 
                type="text" 
                [(ngModel)]="searchTerm" 
                (keyup.enter)="triggerSearch()" 
                class="w-full bg-transparent text-sm text-zinc-900 placeholder-stone-300 focus:outline-none" 
                placeholder="Search flavors, cafes..."
              >
            </div>
            
            <!-- Search Button -->
            <button (click)="triggerSearch()" class="ml-2 p-1.5 rounded-full hover:bg-stone-50 text-stone-400 hover:text-zinc-900 transition-all">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </button>
          </div>

          <!-- ACTIONS (Auth Aware) -->
          <div class="hidden md:flex items-center gap-8 min-w-[140px] justify-end">
            <!-- 1. Wait for Auth to Initialize -->
            @if (auth.initialized()) {
              
              <!-- 2. Authenticated State -->
              @if (auth.currentUser()) {
                <div class="flex items-center gap-4 pl-6 border-l border-stone-200 animate-in fade-in duration-300">
                  <div class="flex flex-col items-end">
                    <span class="text-[10px] font-bold uppercase tracking-widest text-zinc-900 truncate max-w-[100px]">
                      {{ getDisplayName() }}
                    </span>
                    <button (click)="handleLogout()" class="text-[9px] text-stone-400 hover:text-red-500 transition-colors uppercase font-bold tracking-widest">
                      Sign Out
                    </button>
                  </div>
                  <!-- Avatar -->
                  <div 
                    class="w-9 h-9 rounded-full bg-stone-900 text-white flex items-center justify-center text-xs font-bold shadow-md cursor-pointer hover:bg-stone-700 transition-colors overflow-hidden" 
                    [routerLink]="getProfileLink()"
                  >
                    @if (auth.profile()?.avatar_url) {
                      <img [src]="auth.profile()?.avatar_url" class="w-full h-full object-cover">
                    } @else {
                      {{ auth.currentUser()?.email?.[0]?.toUpperCase() }}
                    }
                  </div>
                </div>
              } 
              
              <!-- 3. Guest State -->
              @else {
                <button (click)="showLoginModal.set(true)" class="px-5 py-2 rounded-sm border border-zinc-900 text-zinc-900 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-zinc-900 hover:text-white transition-all duration-300 animate-in fade-in">
                  Curator Access
                </button>
              }

            } @else {
              <!-- 4. Loading/Neutral State (Prevents Flicker) -->
              <div class="flex items-center gap-4 pl-6 border-l border-stone-200">
                <div class="flex flex-col items-end gap-1">
                  <div class="h-2 w-16 bg-stone-100 rounded animate-pulse"></div>
                  <div class="h-1.5 w-10 bg-stone-100 rounded animate-pulse"></div>
                </div>
                <div class="w-9 h-9 rounded-full bg-stone-100 animate-pulse"></div>
              </div>
            }
          </div>

        </div>
      </nav>

      <!-- MAIN CONTENT -->
      <main class="flex-grow relative">
        <router-outlet></router-outlet>
      </main>

      <!-- FOOTER -->
      <footer class="bg-stone-100 border-t border-stone-200 py-20 px-6 mt-auto">
        <div class="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div class="flex flex-col gap-2 text-center md:text-left">
            <span class="font-bold tracking-tighter text-xl">BobaSpot</span>
            <p class="text-[11px] text-stone-400 uppercase tracking-widest italic">The National Bubble Tea Anthology</p>
          </div>
          <div class="flex gap-12 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-500">
            <a href="#" class="hover:text-zinc-900 transition-colors">Archive</a>
            <a href="#" class="hover:text-zinc-900 transition-colors">Registry</a>
            <a href="#" class="hover:text-zinc-900 transition-colors">Legal</a>
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .font-noto { font-family: "Noto Serif", serif; }
    @keyframes progress {
      0% { transform: scaleX(0); }
      50% { transform: scaleX(0.5); }
      100% { transform: scaleX(1); }
    }
    .animate-progress { animation: progress 1s infinite linear; }
  `]
})
export class App {
  private router = inject(Router);
  public auth = inject(AuthService); // Public for template access

  searchTerm = '';
  searchCity = 'USA';
  
  showLoginModal = signal(false);
  isLoading = signal(false);

  constructor() {
    // Show global loading bar during route navigation
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        this.isLoading.set(true);
      } else if (
        event instanceof NavigationEnd || 
        event instanceof NavigationCancel || 
        event instanceof NavigationError
      ) {
        this.isLoading.set(false);
      }
    });
  }

  triggerSearch() {
    this.router.navigate(['/'], { 
      queryParams: { 
        q: this.searchTerm || null, 
        city: (this.searchCity === 'USA' || !this.searchCity) ? null : this.searchCity 
      } 
    });
  }

  resetSearch() {
    this.searchTerm = '';
    this.searchCity = 'USA';
  }

  async handleLogout() {
    await this.auth.signOut();
  }

  // Helper to safely get a display name (Profile Username > Email Prefix > 'Curator')
  getDisplayName(): string {
    return this.auth.profile()?.username || this.auth.currentUser()?.email?.split('@')[0] || 'Curator';
  }

  // Helper to safely build the profile link
  getProfileLink(): string[] {
    const username = this.auth.profile()?.username;
    // Fallback to Setup if username is missing, or Email prefix if waiting
    const fallback = this.auth.currentUser()?.email?.split('@')[0];
    
    if (username) return ['/user', username];
    if (fallback) return ['/user', fallback];
    return ['/setup-profile'];
  }
}
