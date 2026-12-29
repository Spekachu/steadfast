import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { classifyCustomFear } from './utils/fearSorter';

describe('Steadfast App', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('opens in a zoomed-out bird’s-eye view with all gate drawers collapsed', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('First Woods Outing with Your Son');
    expect(el.querySelector('app-mentor-glance')).toBeTruthy();
    expect(el.textContent).toContain('7 big-picture parts');
    // No step details are dumped onto the initial screen
    expect(el.querySelectorAll('app-step-card').length).toBe(0);
  });

  it('expands a gate drawer to show bird’s-eye step rows first (still collapsed)', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.componentInstance.toggleDrawer('route');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('app-step-card').length).toBe(1);
    expect(el.textContent).not.toContain('Explain like I’m five');
  });

  it('switches goals cleanly and resets drawers back to bird’s-eye overview', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.componentInstance.toggleDrawer('route');
    fixture.detectChanges();
    fixture.componentInstance.selectGoal('calm-dinner-host');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain(
      'Host a Calm Dinner for Friends',
    );
    expect(fixture.componentInstance.openDrawerIds().size).toBe(0);
  });

  it('classifies custom fears into constraint, contingency, or parked buckets', () => {
    expect(classifyCustomFear('What if there is no cell signal?').bucket).toBe('constraint');
    expect(classifyCustomFear('What if he gets a blister or is hungry?').bucket).toBe('contingency');
    expect(classifyCustomFear('Should I buy expensive hiking boots first?').bucket).toBe('parked');
  });
});
