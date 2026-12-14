import { Routes } from '@angular/router';

import { LoginPage } from './pages/login/login-page';
import { ProfilePage } from './pages/profile/profile-page';

/** Rutas públicas (sin layout): /auth/login */
export const AUTH_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: LoginPage, title: 'Iniciar sesión' },
];

/** Rutas protegidas (dentro del layout): /profile */
export const PROFILE_ROUTES: Routes = [{ path: '', component: ProfilePage, title: 'Mi perfil' }];
