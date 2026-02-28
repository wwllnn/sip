import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-setup-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-[#FCFAF7] font-noto flex items-center justify-center p-6 selection:bg-stone-200">
      <div class="w-full max-w-lg bg-white p-10 shadow-xl border border-stone-100 rounded-sm">
        
        <!-- Header -->
        <div class="text-center mb-10">
          <span class="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 block mb-3">Onboarding</span>
          <h1 class="text-3xl font-bold text-zinc-900 mb-2">Claim Your Handle</h1>
          <p class="text-stone-500 italic text-sm">Choose a unique identity to start curating.</p>
        </div>

        <form (ngSubmit)="onSubmit()" class="flex flex-col gap-6">
          
          <!-- Username Input -->
          <div class="flex flex-col gap-2">
            <label class="text-[10px] font-bold uppercase tracking-wider text-stone-500">Username <span class="text-red-400">*</span></label>
            <div class="relative">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm font-bold">@</span>
              <input 
                type="text" 
                [(ngModel)]="username" 
                name="username" 
                required 
                minlength="3"
                placeholder="bobalover99" 
                [disabled]="loading()"
                class="w-full bg-stone-50 border border-stone-200 pl-8 pr-4 py-3.5 text-sm outline-none focus:border-stone-400 focus:bg-white transition-all placeholder-stone-300 rounded-sm"
                [class.border-red-300]="errorMessage()"
              >
            </div>
            @if (errorMessage()) {
              <span class="text-xs text-red-500 font-medium italic">{{ errorMessage() }}</span>
            } @else {
              <span class="text-[10px] text-stone-400">This will be your unique URL.</span>
            }
          </div>

          <!-- Submit -->
          <button 
            type="submit" 
            [disabled]="loading() || !username()" 
            class="w-full bg-zinc-900 text-white py-4 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-zinc-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md mt-2"
          >
            @if (loading()) {
              <span class="animate-pulse">Securing Handle...</span>
            } @else {
              <span>Complete Registration</span>
            }
          </button>

        </form>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .font-noto { font-family: "Noto Serif", serif; }
  `]
})
export class SetupProfileComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  username = signal('');
  loading = signal(false);
  errorMessage = signal('');

  async onSubmit() {
    if (!this.username()) return;
    
    this.loading.set(true);
    this.errorMessage.set('');

    try {
      // 1. Update the profile
      await this.auth.updateProfile({
        username: this.username()
      });

      // 2. Success: Go Home
      this.router.navigate(['/']); 
    } catch (err: any) {
      console.error(err);
      
      // Handle Unique Violation (Postgres Error 23505)
      if (err.message?.includes('violates unique constraint') || err.code === '23505') {
        this.errorMessage.set('This username is already taken.');
      } else {
        this.errorMessage.set('Unable to save profile. Please try again.');
      }
    } finally {
      this.loading.set(false);
    }
  }
}