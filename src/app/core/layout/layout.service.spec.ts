import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LayoutService } from './layout.service';

describe('LayoutService', () => {
  let service: LayoutService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    service = TestBed.inject(LayoutService);
  });

  it('starts expanded, in light mode and with the palette closed', () => {
    expect(service.collapsed()).toBe(false);
    expect(service.sidebarExpanded()).toBe(true);
    expect(service.dark()).toBe(false);
    expect(service.paletteOpen()).toBe(false);
  });

  it('collapses the sidebar on desktop with the ☰ button', () => {
    service.isDesktop.set(true);
    service.toggleSidebar();
    expect(service.collapsed()).toBe(true);
    expect(service.sidebarExpanded()).toBe(false);
  });

  it('opens the drawer on mobile with the ☰ button', () => {
    service.isDesktop.set(false);
    service.toggleSidebar();
    expect(service.mobileOpen()).toBe(true);
    expect(service.sidebarExpanded()).toBe(true);
  });

  it('applies and remembers the dark theme', () => {
    service.toggleTheme();
    TestBed.tick();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('theme')).toBe('dark');

    service.toggleTheme();
    TestBed.tick();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('closes the mobile drawer when opening the palette', () => {
    service.isDesktop.set(false);
    service.toggleMobile();
    service.openPalette();
    expect(service.mobileOpen()).toBe(false);
    expect(service.paletteOpen()).toBe(true);
  });
});
