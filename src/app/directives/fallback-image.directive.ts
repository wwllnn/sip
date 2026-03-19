import { Directive, ElementRef, HostListener, input, inject } from '@angular/core';

@Directive({
  selector: 'img[appFallback]',
  standalone: true
})
export class FallbackImageDirective {
  private el = inject<ElementRef<HTMLImageElement>>(ElementRef);

  // Strictly using your local image from the public folder
  private localFallback = './tea.PNG';

  appFallback = input<string>('');

  @HostListener('error')
  onError() {
    const targetSrc = this.appFallback() || this.localFallback;

    // Prevent infinite loops just in case the local fallback file itself goes missing
    if (!this.el.nativeElement.src.includes(this.localFallback)) {
      this.el.nativeElement.src = targetSrc;
    }
  }
}