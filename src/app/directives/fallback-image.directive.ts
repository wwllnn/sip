import { Directive, ElementRef, HostListener, input, inject } from '@angular/core';

@Directive({
  selector: 'img[appFallback]',
  standalone: true
})
export class FallbackImageDirective {
  private el = inject<ElementRef<HTMLImageElement>>(ElementRef);

  /**
   * 1. Ensure the path starts with a leading slash '/assets/...'
   * 2. Verify the filename matches exactly: defaultboba.webp
   */
  private defaultFallback = '/assets/defaultboba.webp';

  /**
   * EMERGENCY FALLBACK: 
   * If your local file is missing, you can use this URL to verify the 
   * directive is working.
   */
  private remoteFallback = 'https://images.unsplash.com/photo-1558160074-4d7d8bdf4256?auto=format&fit=crop&q=80&w=800';

  appFallback = input<string>('');

  @HostListener('error')
  onError() {
    const customFallback = this.appFallback();
    const targetSrc = customFallback || this.defaultFallback;

    // Resolve the full URL for comparison
    const fullFallbackUrl = targetSrc.startsWith('http') 
      ? targetSrc 
      : window.location.origin + targetSrc;

    // Safety check: If we already tried the local fallback and it failed,
    // switch to the remote fallback to prevent a broken UI.
    if (this.el.nativeElement.src === fullFallbackUrl) {
      if (this.el.nativeElement.src !== this.remoteFallback) {
        this.el.nativeElement.src = this.remoteFallback;
      }
      return;
    }

    this.el.nativeElement.src = targetSrc;
  }
}