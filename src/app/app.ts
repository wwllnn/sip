import { 
  Component, 
  signal, 
  inject, 
  OnInit, 
  ChangeDetectionStrategy 
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  RouterOutlet, 
  RouterLink, 
  Router, 
  ActivatedRoute, 
  NavigationStart, 
  NavigationEnd, 
  NavigationCancel, 
  NavigationError 
} from '@angular/router';
import { FormsModule } from '@angular/forms';

// Service & Component Imports
import { AuthService } from './services/auth.service';
import { LoginModalComponent } from './components/login-modal/login-modal.component';

/**
 * MAIN APP COMPONENT
 * Neo-Brutalist "Sip" Edition.
 * High-contrast layout with bold structural outlines and pink accents.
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
    <!-- Load Fonts Globally (Includes VT323 for the retro timestamp) -->
    <link href="https://fonts.googleapis.com/css2?family=Patrick+Hand&family=Courier+Prime:wght@400;700&family=VT323&display=swap" rel="stylesheet">
    
    <div class="min-h-screen bg-[#FFF4F8] font-sans text-black flex flex-col selection:bg-black selection:text-white relative">
      
      <!-- GLOBAL LOADING BAR -->
      @if (isLoading() || !auth.initialized()) {
        <div class="fixed top-0 left-0 w-full h-1.5 z-[100] bg-white overflow-hidden border-b-2 border-black">
          <div class="h-full bg-[#FF499E] animate-progress origin-left"></div>
        </div>
      }

      <!-- LOGIN MODAL -->
      @if (showLoginModal()) {
        <app-login-modal (close)="showLoginModal.set(false)"></app-login-modal>
      }

      <!-- NAVIGATION BAR -->
      <nav class="sticky top-0 z-50 bg-white border-b-4 border-black px-4 sm:px-6 py-4">
        <div class="max-w-[1600px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6 md:gap-0">
          
          <!-- BRAND LOGO -->
          <a routerLink="/" (click)="resetSearch()" class="flex items-center gap-4 group shrink-0 cursor-pointer text-decoration-none">
            <div class="w-12 h-12 bg-black border-2 border-black text-white flex items-center justify-center shadow-[4px_4px_0px_0px_#FF499E] group-hover:translate-x-[2px] group-hover:translate-y-[2px] group-hover:shadow-none transition-all">
              <span class="text-2xl">🧋</span>
            </div>
            <div class="flex flex-col justify-center">
              <span class="font-black text-4xl tracking-tighter leading-[0.8] uppercase text-black">Sip</span>
              <span class="text-[10px] font-black text-black mt-1 uppercase tracking-[0.2em] bg-[#FF499E] px-1 w-fit">National</span>
            </div>
          </a>

          <!-- SEARCH BAR -->
          <div class="flex w-full md:max-w-xl bg-white border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] focus-within:translate-y-[2px] focus-within:translate-x-[2px] focus-within:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all">
            
            <!-- Type Picker -->
            <div class="flex items-center border-r-4 border-black bg-stone-50 px-4 shrink-0">
              <select [(ngModel)]="searchType" class="bg-transparent text-xs font-black uppercase tracking-widest text-black focus:outline-none cursor-pointer py-3 outline-none">
                <option value="items">Drinks</option>
                <option value="users">Curators</option>
              </select>
            </div>
            
            <!-- Term Input -->
            <div class="flex-1 flex items-center px-5 py-3">
              <input 
                type="text" 
                [(ngModel)]="searchTerm" 
                (keyup.enter)="triggerSearch()" 
                class="w-full bg-transparent text-sm font-bold uppercase tracking-tight placeholder-stone-300 focus:outline-none" 
                [placeholder]="searchType === 'items' ? 'Search records...' : 'Find identity...'"
              >
            </div>
            
            <!-- Search Button -->
            <button (click)="triggerSearch()" class="px-6 border-l-4 border-black bg-black text-white hover:bg-[#FF499E] hover:text-black transition-colors flex items-center justify-center group">
              <svg class="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="4">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </div>

          <!-- ACTIONS -->
          <div class="hidden md:flex items-center justify-end min-w-[200px]">
            @if (auth.initialized()) {
              
              @if (auth.currentUser()) {
                <div class="flex items-center gap-5">
                  <div class="flex flex-col items-end">
                    <span class="text-xs font-black uppercase tracking-tighter text-black truncate max-w-[140px]">
                      {{ getDisplayName() }}
                    </span>
                    <button (click)="handleLogout()" class="text-[9px] font-black text-stone-400 hover:text-red-500 transition-colors mt-1 uppercase tracking-widest border-b border-transparent hover:border-red-500">
                      Archive Session
                    </button>
                  </div>
                  
                  <div 
                    class="w-12 h-12 bg-white border-4 border-black text-black flex items-center justify-center text-sm font-black shadow-[4px_4px_0px_0px_#FF499E] cursor-pointer hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all overflow-hidden" 
                    [routerLink]="getProfileLink()"
                  >
                    @if (auth.profile()?.avatar_url) {
                      <img [src]="auth.profile()?.avatar_url" class="w-full h-full object-cover">
                    } @else {
                      {{ auth.currentUser()?.email?.[0]?.toUpperCase() || 'C' }}
                    }
                  </div>
                </div>
              } 
              @else {
                <button (click)="showLoginModal.set(true)" class="bg-black text-white border-2 border-black px-6 py-3 text-[10px] font-black uppercase tracking-[0.2em] shadow-[4px_4px_0px_0px_#FF499E] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all">
                  Curator Access
                </button>
              }

            } @else {
              <div class="flex items-center gap-4">
                <div class="h-8 w-24 bg-stone-100 border-2 border-black animate-pulse"></div>
                <div class="w-12 h-12 bg-stone-100 border-4 border-black animate-pulse"></div>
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
      <footer class="bg-black text-white py-16 px-6 mt-auto border-t-[8px] border-[#FF499E]">
        <div class="max-w-[1600px] mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
          <div class="flex flex-col gap-4">
            <span class="font-black tracking-tighter text-6xl uppercase leading-none">Sip</span>
            <p class="text-[10px] font-black uppercase tracking-[0.3em] text-[#FF499E] border-2 border-[#FF499E] px-3 py-1.5 w-fit">
              The National Boba Registry
            </p>
          </div>
          
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-12 text-[10px] font-black uppercase tracking-[0.2em]">
            <div class="flex flex-col gap-4">
              <span class="text-stone-500 uppercase tracking-widest">Directory</span>
              <a href="#" class="hover:text-[#FF499E] transition-colors text-decoration-none text-white">Archive</a>
              <a href="#" class="hover:text-[#FF499E] transition-colors text-decoration-none text-white">Map Update</a>
            </div>
            <div class="flex flex-col gap-4">
              <span class="text-stone-500 uppercase tracking-widest">Identity</span>
              <a href="#" class="hover:text-[#FF499E] transition-colors text-decoration-none text-white">Registry</a>
              <a href="#" class="hover:text-[#FF499E] transition-colors text-decoration-none text-white">Curators</a>
            </div>
            <div class="flex flex-col gap-4">
              <span class="text-stone-500 uppercase tracking-widest">System</span>
              <a href="#" class="hover:text-[#FF499E] transition-colors text-decoration-none text-white">Legal</a>
              <a href="#" class="hover:text-[#FF499E] transition-colors text-decoration-none text-white">Contact</a>
            </div>
          </div>
        </div>
        
        <div class="max-w-[1600px] mx-auto mt-20 pt-8 border-t border-white/10 flex justify-between items-center text-[8px] font-black uppercase tracking-[0.4em] text-stone-600">
          <span>© 2026 SIP NATIONAL</span>
          <span>EST. 2024 // VOL 01</span>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    :host { display: block; }
    @keyframes progress {
      0% { transform: scaleX(0); }
      50% { transform: scaleX(0.7); }
      100% { transform: scaleX(1); }
    }
    .animate-progress { animation: progress 1.5s infinite cubic-bezier(0.65, 0, 0.35, 1); }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  public auth = inject(AuthService);

  searchTerm = '';
  searchType: 'items' | 'users' = 'items';
  
  showLoginModal = signal(false);
  isLoading = signal(false);

  constructor() {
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

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['q'] !== undefined) {
        this.searchTerm = params['q'];
      } else {
        this.searchTerm = '';
      }

      if (params['type'] !== undefined) {
        this.searchType = params['type'] as any;
      } else {
        this.searchType = 'items';
      }
    });
  }

  triggerSearch() {
    this.router.navigate(['/'], { 
      queryParams: { 
        q: this.searchTerm || null,
        type: this.searchType === 'items' ? null : this.searchType 
      } 
    });
  }

  resetSearch() {
    this.searchTerm = '';
    this.searchType = 'items';
  }

  async handleLogout() {
    await this.auth.signOut();
  }

  getDisplayName(): string {
    return this.auth.profile()?.username || this.auth.currentUser()?.email?.split('@')[0] || 'Curator';
  }

  getProfileLink(): string[] {
    const username = this.auth.profile()?.username;
    const fallback = this.auth.currentUser()?.email?.split('@')[0];
    
    if (username) return ['/user', username];
    if (fallback) return ['/user', fallback];
    return ['/setup-profile'];
  }
}