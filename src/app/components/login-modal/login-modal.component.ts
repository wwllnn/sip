import { Component, signal, output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fixed inset-0 z-[100] flex items-center justify-center px-4 font-sans">
      
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-stone-900/60 backdrop-blur-sm transition-opacity" (click)="close.emit()"></div>

      <!-- Modal Card -->
      <div class="relative bg-white w-full max-w-md p-8 sm:p-10 shadow-[15px_15px_0px_0px_rgba(0,0,0,1)] border-4 border-black animate-slide-up rotate-[-1deg]">
        
        <!-- Top Tape Decor -->
        <div class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-8 bg-black/10 border-2 border-black border-dashed rotate-2 z-[-1]"></div>

        <!-- Chunky Close Button -->
        <button (click)="close.emit()" class="absolute -top-4 -right-4 bg-[#FF499E] text-black border-4 border-black w-12 h-12 flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all z-10">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="4"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        <!-- STATE: SUCCESS -->
        @if (viewState() === 'success') {
          <div class="text-center py-6 animate-fade-in">
            <div class="w-20 h-20 bg-[#FF499E] text-black border-4 border-black rounded-full flex items-center justify-center mx-auto mb-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="4"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
            </div>
            <h3 class="text-3xl font-black uppercase tracking-tighter text-black mb-3">Check your email</h3>
            <p class="text-[10px] font-bold text-stone-500 uppercase tracking-widest mb-10 leading-relaxed">
              {{ isRecovery() ? 'Password reset link sent to' : 'Confirmation link sent to' }} <br>
              <span class="text-black bg-[#FBCFE8] px-2 py-1 inline-block mt-3 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rotate-1">{{ email() }}</span>
            </p>
            <button (click)="close.emit()" class="w-full bg-black text-white py-4 text-[10px] font-black uppercase tracking-[0.2em] border-4 border-black hover:bg-[#FF499E] hover:text-black transition-colors shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]">
              Done
            </button>
          </div>
        }

        <!-- STATE: FORM -->
        @else {
          <div class="text-center mb-10 mt-2">
            <h2 class="text-4xl font-black uppercase tracking-tighter text-black leading-none mb-2">
              {{ isRecovery() ? 'Reset your password' : (isSignUp() ? 'Create a Sip account' : 'Sign in to Sip') }}
            </h2>
            <span class="text-[10px] font-black uppercase tracking-[0.3em] text-stone-400 bg-stone-100 border-2 border-stone-200 px-3 py-1 inline-block shadow-sm">
              {{ isRecovery() ? 'Reset your Sip password' : (isSignUp() ? 'Join Sip' : 'Use your Sip account') }}
            </span>
          </div>

          <form (ngSubmit)="onSubmit()" class="flex flex-col gap-6">
            
            <!-- Email Input -->
            <div class="flex flex-col gap-2 text-left">
              <label class="text-[10px] font-black uppercase tracking-widest text-black">Email Address</label>
              <input type="email" [(ngModel)]="email" name="email" required placeholder="editor@bobaspot.com" [disabled]="viewState() === 'loading'" class="w-full bg-stone-50 border-4 border-black px-4 py-3.5 text-sm font-bold outline-none focus:bg-[#FBCFE8] transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] placeholder-stone-400 disabled:opacity-50">
            </div>

            <!-- Username Input (Only for Sign Up) -->
            @if (isSignUp() && !isRecovery()) {
              <div class="flex flex-col gap-2 text-left animate-slide-up">
                <label class="text-[10px] font-black uppercase tracking-widest text-black">Username</label>
                <div class="relative flex shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <span class="bg-black text-white border-4 border-black border-r-0 px-4 py-3.5 text-sm font-black flex items-center justify-center">@</span>
                  <input type="text" [(ngModel)]="username" name="username" required placeholder="bobalover99" [disabled]="viewState() === 'loading'" class="w-full bg-stone-50 border-4 border-black px-4 py-3.5 text-sm font-bold outline-none focus:bg-[#FBCFE8] transition-colors placeholder-stone-400 disabled:opacity-50">
                </div>
              </div>
            }

            <!-- Password Input (Hidden in Recovery Mode) -->
            @if (!isRecovery()) {
              <div class="flex flex-col gap-2 text-left animate-slide-up">
                <div class="flex justify-between items-end">
                  <label class="text-[10px] font-black uppercase tracking-widest text-black">Password</label>
                  @if (!isSignUp()) {
                    <button type="button" (click)="toggleRecovery()" class="text-[8px] font-black uppercase tracking-widest text-stone-400 hover:text-[#FF499E] transition-colors">Forgot password?</button>
                  }
                </div>
                <input type="password" [(ngModel)]="password" name="password" required minlength="6" placeholder="••••••••" [disabled]="viewState() === 'loading'" class="w-full bg-stone-50 border-4 border-black px-4 py-3.5 text-sm font-bold tracking-[0.2em] outline-none focus:bg-[#FBCFE8] transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] placeholder-stone-400 disabled:opacity-50">
              </div>
            }

            @if (errorMessage()) {
              <div class="p-3 bg-red-500 text-white border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-[10px] font-black uppercase tracking-widest text-center mt-2 animate-slide-up rotate-1">
                {{ errorMessage() }}
              </div>
            }

            <!-- Submit Button -->
            <button type="submit" [disabled]="viewState() === 'loading'" class="w-full bg-black text-white py-4 mt-4 text-[11px] font-black uppercase tracking-[0.2em] border-4 border-black hover:bg-[#FF499E] hover:text-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-3 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px]">
              @if (viewState() === 'loading') {
                <span class="w-4 h-4 border-4 border-black border-t-white rounded-full animate-spin"></span>
                <span>Processing...</span>
              } @else {
                <span>{{ isRecovery() ? 'Send reset link' : (isSignUp() ? 'Create account' : 'Sign in') }}</span>
              }
            </button>
          </form>

          <div class="mt-8 text-center border-t-4 border-black border-dashed pt-6">
            @if (isRecovery()) {
              <button (click)="isRecovery.set(false); isSignUp.set(false); errorMessage.set('');" type="button" class="text-[9px] font-black uppercase tracking-[0.2em] text-stone-500 hover:text-[#FF499E] transition-colors border-b-2 border-transparent hover:border-[#FF499E] pb-1">
                Back to sign in
              </button>
            } @else {
              <button (click)="toggleMode()" type="button" class="text-[9px] font-black uppercase tracking-[0.2em] text-stone-500 hover:text-[#FF499E] transition-colors border-b-2 border-transparent hover:border-[#FF499E] pb-1">
                {{ isSignUp() ? 'Already have an account? Sign in' : 'New to Sip? Create an account' }}
              </button>
            }
          </div>
        }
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
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }
  `]
})
export class LoginModalComponent {
  close = output<void>();
  private auth = inject(AuthService);

  email = signal('');
  username = signal('');
  password = signal('');
  
  isSignUp = signal(false);
  isRecovery = signal(false);
  
  viewState = signal<'idle' | 'loading' | 'success'>('idle');
  errorMessage = signal('');

  toggleMode() {
    this.isSignUp.update(v => !v);
    this.isRecovery.set(false);
    this.errorMessage.set('');
    this.viewState.set('idle');
  }

  toggleRecovery() {
    this.isRecovery.set(true);
    this.isSignUp.set(false);
    this.errorMessage.set('');
    this.viewState.set('idle');
  }

  async onSubmit() {
    // If in recovery mode, we only need email
    if (!this.email() || (!this.password() && !this.isRecovery())) return;
    
    // Validate username if signing up
    if (this.isSignUp() && !this.username()) {
      this.errorMessage.set('Please choose a username.');
      return;
    }

    this.viewState.set('loading');
    this.errorMessage.set('');

    try {
      if (this.isRecovery()) {
        // Call recovery method instead of sign-in/sign-up
        await this.auth.resetPassword(this.email());
        this.viewState.set('success');
      } 
      else if (this.isSignUp()) {
        const data = await this.auth.signUp(this.email(), this.password(), this.username());
        
        if (!data.session) {
          this.viewState.set('success'); // Email confirm required
        } else {
          this.close.emit(); // Logged in immediately
        }
      } 
      else {
        await this.auth.signInWithPassword(this.email(), this.password());
        this.close.emit();
      }
    } catch (err: any) {
      console.error(err);
      this.viewState.set('idle');
      // Friendly error if username is taken
      if (err.message?.includes('violates unique constraint')) {
        this.errorMessage.set('That handle is already taken.');
      } else {
        this.errorMessage.set(err.message || 'We could not complete your request. Please try again.');
      }
    }
  }
}