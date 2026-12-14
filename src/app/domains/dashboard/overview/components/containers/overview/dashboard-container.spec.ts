import { HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { throwError } from 'rxjs';

import { AuthService } from '@core/auth/auth.service';
import { MOCK_CONFIG } from '@core/mock/api/constants/constants';
import { mockApiInterceptor } from '@core/mock/api/interceptor/mock-api.interceptor';
import DashboardContainer from './dashboard-container';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Integración: container + presenters + API simulada */
describe('DashboardContainer', () => {
  beforeEach(() => {
    MOCK_CONFIG.failRate = 0;
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([mockApiInterceptor])), provideRouter([])],
    });
    TestBed.inject(AuthService).login('ana.perez@correo.com');
  });

  it('shows real KPIs, the 14-day chart, recent orders and products to restock', async () => {
    const fixture = TestBed.createComponent(DashboardContainer);
    await wait(450);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const cards = [...el.querySelectorAll('app-stat-card')].map((c) =>
      c.textContent!.replace(/\s+/g, ' '),
    );
    expect(cards).toHaveLength(4);
    expect(cards[0]).toMatch(/Ventas \(30 días\)\s*\$[\d,]+\.\d{2}/);
    expect(cards[1]).toContain('Ticket promedio');
    expect(el.querySelector('h1')!.textContent).toContain(
      TestBed.inject(AuthService).currentUser()!.name,
    );

    expect(el.querySelectorAll('app-sales-chart .flex-1.group').length).toBe(14);
    expect(el.querySelectorAll('app-recent-orders a[href^="/sales/orders/"]').length).toBe(5);
    expect(
      el.querySelectorAll('app-low-stock-list a[href*="/inventory/movements/new?productId="]')
        .length,
    ).toBeGreaterThan(0);
  });
});

describe('DashboardContainer (API caída)', () => {
  it('shows the error with a retry button', async () => {
    TestBed.configureTestingModule({
      providers: [
        // Toda petición responde 503: así se ve el estado de error
        provideHttpClient(
          withInterceptors([() => throwError(() => new HttpErrorResponse({ status: 503 }))]),
        ),
        provideRouter([]),
      ],
    });
    const fixture = TestBed.createComponent(DashboardContainer);
    await fixture.whenStable();
    const alert = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Reintentar');
    expect((fixture.nativeElement as HTMLElement).querySelector('app-stat-card')).toBeNull();
  });
});
