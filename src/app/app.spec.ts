import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { AuthService } from '@core/auth/auth.service';
import { mockApiInterceptor } from '@core/mock/api/interceptor/mock-api.interceptor';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(withInterceptors([mockApiInterceptor]))],
    }).compileComponents();
  });

  it('redirects to the login page when not authenticated', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/dashboard');
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/auth/login');
    expect((fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent).toContain(
      'Gestión Comercial',
    );
  });

  it('shows the layout with the main menu after login', async () => {
    TestBed.inject(AuthService).login('demo@correo.com');
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/dashboard');
    await fixture.whenStable();

    // Primer elemento de cada opción del menú: <a> (ítem simple) o <button> (ítem con submenú)
    const items = (fixture.nativeElement as HTMLElement).querySelectorAll(
      '#app-sidebar nav > ul > li > :first-child',
    );
    expect(Array.from(items).map((el) => el.textContent?.trim())).toEqual([
      'Dashboard',
      'Tienda pública',
      'Ventas',
      'Inventario',
      'Catálogo',
      'Configuración',
    ]);
  });
});
