import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-update-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-[80vh] bg-[#F2F0E9] text-black font-sans flex items-center justify-center p-4 bulletin-board selection:bg-[#FBCFE8]">
       <div class="bg-white w-full max-w-md p-8 sm:p-10 shadow-[15px_15px_0px_0px_rgba(0,0,0,1)] border-4 border-black rotate-[-1deg] relative animate-slide-up">
           
           <!-- Tape Decor -->
           <div class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-8 bg-black/10 border-2 border-black border-dashed rotate-2 z-[-1]"></div>
           
           <h2 class="text-4xl font-black uppercase tracking-tighter text-black leading-none mb-2 text-center mt-2">New Password</h2>
           <p class="text-[10px] font-black uppercase tracking-widest text-stone-400 text-center mb-8 bg-stone-100 border-2 border-stone-200 px-3 py-1 mx-auto w-fit shadow-sm">Choose a new password for your Sip account</p>
           
           @if (isSuccess()) {
              <div class="bg-[#FF499E] border-4 border-black p-8 text-black text-center shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] animate-fade-in rotate-1">
                <div class="w-12 h-12 bg-white border-4 border-black rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="4"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
                </div>
                <h3 class="font-black uppercase tracking-widest text-lg mb-2 leading-none">Password Updated</h3>
                <p class="text-[10px] font-bold uppercase tracking-widest mb-6">Your Sip password has been updated.</p>
                
                <button routerLink="/" class="bg-black text-white px-6 py-3 text-[10px] font-black uppercase tracking-[0.2em] border-2 border-black hover:bg-white hover:text-black transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none w-full">
                  Return to Feed
                </button>
              </div>
           } @else {
             <form (ngSubmit)="onSubmit()" class="flex flex-col gap-6">
                
                <div class="flex flex-col gap-2 text-left">
                  <label class="text-[10px] font-black uppercase tracking-widest text-black">New Password</label>
                  <input type="password" [(ngModel)]="newPassword" name="newPassword" required minlength="6" placeholder="••••••••" [disabled]="isLoading()" class="w-full bg-stone-50 border-4 border-black px-4 py-3.5 text-sm font-bold tracking-[0.2em] outline-none focus:bg-[#FBCFE8] transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] placeholder-stone-400 disabled:opacity-50">
                </div>

                @if (errorMessage()) {
                  <div class="p-3 bg-red-500 text-white border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-[10px] font-black uppercase tracking-widest text-center animate-slide-up rotate-1">
                    {{ errorMessage() }}
                  </div>
                }

                <button type="submit" [disabled]="isLoading() || newPassword().length < 6" class="w-full bg-black text-white py-4 mt-2 text-[11px] font-black uppercase tracking-[0.2em] border-4 border-black hover:bg-[#FF499E] hover:text-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-3 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px]">
                  @if (isLoading()) {
                    <span class="w-4 h-4 border-4 border-black border-t-white rounded-full animate-spin"></span>
                    <span>Encrypting...</span>
                  } @else {
                    <span>Update Password</span>
                  }
                </button>
             </form>
           }
       </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .bulletin-board { background-color: #F2F0E9; background-image: radial-gradient(circle, #E2E0D9 1.4px, transparent 1.8px); background-size: 14px 14px; }
    @keyframes slideUp { 
      from { opacity: 0; transform: translateY(15px) rotate(-1deg); } 
      to { opacity: 1; transform: translateY(0) rotate(-0.5deg); } 
    }
    .animate-slide-up { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }
  `]
})
export class UpdatePasswordComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  newPassword = signal('');
  isLoading = signal(false);
  isSuccess = signal(false);
  errorMessage = signal('');

  async onSubmit() {
    if (this.newPassword().length < 6) return;
    
    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      await this.auth.updatePassword(this.newPassword());
      this.isSuccess.set(true);
    } catch (err: any) {
      console.error(err);
      this.errorMessage.set(err.message || 'Failed to update password. The recovery link may have expired.');
    } finally {
      this.isLoading.set(false);
    }
  }
}