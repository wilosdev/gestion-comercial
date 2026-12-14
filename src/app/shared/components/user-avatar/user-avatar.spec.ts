import { TestBed } from '@angular/core/testing';
import { UserAvatar, getInitials } from './user-avatar';

describe('getInitials', () => {
  it('uses the first and last word', () => {
    expect(getInitials('Ana María Pérez')).toBe('AP');
  });

  it('works with a single name', () => {
    expect(getInitials('carlos')).toBe('C');
  });

  it('returns "?" for an empty name', () => {
    expect(getInitials('   ')).toBe('?');
  });
});

describe('UserAvatar', () => {
  it('renders the initials and the name', async () => {
    const fixture = TestBed.createComponent(UserAvatar);
    fixture.componentRef.setInput('name', 'Usuario Demo');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.avatar__circle')?.textContent?.trim()).toBe('UD');
    expect(el.querySelector('.avatar__name')?.textContent).toBe('Usuario Demo');
  });
});
