import { Routes } from '@angular/router';
import { authReadyGuard } from './guards/auth-ready.guard';

export const routes: Routes = [
  { 
    path: '', 
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent),
    canActivate: [authReadyGuard] 
  },
  { 
    path: 'cafe/:id', 
    loadComponent: () => import('./pages/cafe/cafe.component').then(m => m.CafeComponent),
    canActivate: [authReadyGuard]
  },
  { 
    path: 'user/:username', 
    loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent),
    canActivate: [authReadyGuard]
  },
  { 
    path: 'setup-profile', 
    loadComponent: () => import('./pages/setup-profile/setup-profile.component').then(m => m.SetupProfileComponent),
    canActivate: [authReadyGuard]
  },
  { 
    path: 'item/:id', 
    loadComponent: () => import('./pages/item/item.component').then(m => m.ItemComponent),
    canActivate: [authReadyGuard]
  },
  { 
    path: 'update-password', 
    loadComponent: () => import('./pages/update-password/update-password.component').then(c => c.UpdatePasswordComponent) 
  },
  { 
    path: '**', 
    redirectTo: '' 
  },

];