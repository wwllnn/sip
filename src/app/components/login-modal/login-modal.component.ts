import { Component, signal, output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fixed inset-0 z-[100] flex items-center justify-center px-4 font-noto">
      
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-stone-900/40 backdrop-blur-sm transition-opacity" (click)="close.emit()"></div>

      <!-- Modal Card -->
      <div class="relative bg-[#FCFAF7] w-full max-w-md p-10 shadow-2xl rounded-sm border border-stone-200 animate-slide-up">
        
        <button (click)="close.emit()" class="absolute top-6 right-6 text-stone-400 hover:text-zinc-900 transition-colors">
          <svg xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" /></svg>
        </button>

        <!-- STATE: SUCCESS -->
        @if (viewState() === 'success') {
          <div class="text-center py-8">
            <div class="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            </div>
            <h3 class="text-2xl font-bold text-zinc-900 mb-2">Check your inbox</h3>
            <p class="text-stone-500 italic mb-8">We've sent a magic link to <span class="font-semibold text-zinc-900">{{ email() }}</span>.</p>
            <button (click)="close.emit()" class="text-[10px] font-bold uppercase tracking-widest border-b border-zinc-900 pb-1 hover:text-stone-500 hover:border-stone-500 transition-colors">Close Window</button>
          </div>
        }

        <!-- STATE: FORM -->
        @else {
          <div class="text-center mb-8">
            <span class="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 block mb-3">
              {{ isSignUp() ? 'Join the Registry' : 'Curator Access' }}
            </span>
            <h2 class="text-3xl font-bold text-zinc-900">{{ isSignUp() ? 'Create Account' : 'Sign In' }}</h2>
          </div>

          <form (ngSubmit)="onSubmit()" class="flex flex-col gap-5">
            
            <!-- Email Input -->
            <div class="flex flex-col gap-1.5 text-left">
              <label class="text-[10px] font-bold uppercase tracking-wider text-stone-500">Email Address</label>
              <input type="email" [(ngModel)]="email" name="email" required placeholder="editor@bobaspot.com" [disabled]="viewState() === 'loading'" class="w-full bg-stone-50 border border-stone-200 px-4 py-3 text-sm outline-none focus:border-stone-400 focus:bg-white transition-all placeholder-stone-300 rounded-sm">
            </div>

            <!-- Username Input (Only for Sign Up) -->
            @if (isSignUp()) {
              <div class="flex flex-col gap-1.5 text-left animate-slide-up">
                <label class="text-[10px] font-bold uppercase tracking-wider text-stone-500">Choose Handle</label>
                <div class="relative">
                  <span class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm">@</span>
                  <input type="text" [(ngModel)]="username" name="username" required placeholder="bobalover99" [disabled]="viewState() === 'loading'" class="w-full bg-stone-50 border border-stone-200 pl-8 pr-4 py-3 text-sm outline-none focus:border-stone-400 focus:bg-white transition-all placeholder-stone-300 rounded-sm">
                </div>
              </div>
            }

            <!-- Password Input -->
            <div class="flex flex-col gap-1.5 text-left">
              <label class="text-[10px] font-bold uppercase tracking-wider text-stone-500">Password</label>
              <input type="password" [(ngModel)]="password" name="password" required minlength="6" placeholder="••••••••" [disabled]="viewState() === 'loading'" class="w-full bg-stone-50 border border-stone-200 px-4 py-3 text-sm outline-none focus:border-stone-400 focus:bg-white transition-all placeholder-stone-300 rounded-sm">
            </div>

            @if (errorMessage()) {
              <div class="p-3 bg-red-50 border border-red-100 text-red-600 text-xs italic text-center">{{ errorMessage() }}</div>
            }

            <!-- Submit Button -->
            <button type="submit" [disabled]="viewState() === 'loading'" class="w-full bg-zinc-900 text-white py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-zinc-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 shadow-lg mt-2">
              @if (viewState() === 'loading') {
                <span class="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                <span>Processing...</span>
              } @else {
                <span>{{ isSignUp() ? 'Create Account' : 'Sign In' }}</span>
              }
            </button>
          </form>

          <div class="mt-8 text-center border-t border-stone-100 pt-6">
            <button (click)="toggleMode()" class="text-xs text-stone-500 hover:text-zinc-900 underline underline-offset-4 transition-colors">
              {{ isSignUp() ? 'Already have an account? Sign In' : 'Need an account? Join Now' }}
            </button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .font-noto { font-family: "Noto Serif", serif; }
    @keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    .animate-slide-up { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  `]
})
export class LoginModalComponent {
  close = output<void>();
  private auth = inject(AuthService);

  email = signal('');
  username = signal(''); // New Signal
  password = signal('');
  isSignUp = signal(false);
  
  viewState = signal<'idle' | 'loading' | 'success'>('idle');
  errorMessage = signal('');

  toggleMode() {
    this.isSignUp.update(v => !v);
    this.errorMessage.set('');
    this.viewState.set('idle');
  }

  async onSubmit() {
    if (!this.email() || !this.password()) return;
    
    // Validate username if signing up
    if (this.isSignUp() && !this.username()) {
      this.errorMessage.set('Please choose a username.');
      return;
    }

    this.viewState.set('loading');
    this.errorMessage.set('');

    try {
      if (this.isSignUp()) {
        const data = await this.auth.signUp(this.email(), this.password(), this.username());
        
        if (!data.session) {
          this.viewState.set('success'); // Email confirm required
        } else {
          this.close.emit(); // Logged in immediately
        }
      } else {
        await this.auth.signInWithPassword(this.email(), this.password());
        this.close.emit();
      }
    } catch (err: any) {
      console.error(err);
      this.viewState.set('idle');
      // Friendly error if username is taken (Postgres error 23505)
      if (err.message?.includes('violates unique constraint')) {
        this.errorMessage.set('That username is already taken.');
      } else {
        this.errorMessage.set(err.message || 'Authentication failed.');
      }
    }
  }
}
