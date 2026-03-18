import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FallbackImageDirective } from '../../directives/fallback-image.directive';

export interface ItemCardData {
  id: number | string;
  name: string;
  image_url: string;
  average_rating?: number | string | null;
  price?: number | null;
  tags?: string[];
  cafes?: {
    id?: number | string;
    name: string;
  };
}

@Component({
  selector: 'app-item-card',
  standalone: true,
  imports: [CommonModule, RouterLink, FallbackImageDirective],
  template: `
    <a [routerLink]="['/item', item().id]" class="bg-white border-2 border-black p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all flex flex-col gap-3 group h-full">
      <div class="aspect-square border-2 border-black bg-stone-100 overflow-hidden relative">
        <img [src]="item().image_url" appFallback class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
        
        <!-- RATING BADGE -->
        <div class="absolute top-2 left-2 bg-white border-2 border-black px-1.5 py-0.5 shadow-[2px_2px_0px_0px_#000] flex items-center gap-1 z-10 rotate-[-2deg]">
          <span class="text-[10px] font-black leading-none mt-0.5">{{ item().average_rating || 'NEW' }}</span>
          <svg class="w-2.5 h-2.5 text-yellow-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z"/></svg>
        </div>

        @if (item().price) {
          <div class="absolute bottom-2 right-2 bg-black text-white px-2 py-1 text-[10px] font-black font-receipt shadow-[2px_2px_0px_0px_#FF499E] rotate-[-2deg]">
            {{ item().price | currency }}
          </div>
        }
      </div>
      
      <div class="flex flex-col leading-tight flex-grow">
        <h3 class="font-black uppercase tracking-tight text-lg group-hover:text-[#FF499E] transition-colors truncate">{{ item().name }}</h3>
        <p class="text-[10px] font-black uppercase tracking-widest text-stone-400 truncate mb-2">
          At {{ item().cafes?.name || fallbackCafeName() }}
        </p>
        
        <!-- TAGS -->
        <div class="flex flex-wrap gap-1 mt-auto">
          @if (item().tags; as tags) {
            @for (tag of tags.slice(0, 3); track tag) {
              <span class="text-[8px] font-black uppercase tracking-widest text-stone-500 border border-stone-200 bg-stone-50 px-1.5 py-0.5 shadow-sm truncate max-w-[80px]">#{{ tag }}</span>
            }
          }
        </div>
      </div>
    </a>
  `,
  styles: [`
    :host { display: block; height: 100%; }
    .font-receipt { font-family: 'Courier Prime', monospace; }
  `]
})
export class ItemCardComponent {
  item = input.required<ItemCardData>();
  fallbackCafeName = input<string>('Unknown Location');
}