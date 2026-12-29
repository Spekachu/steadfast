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

  it('renders the default woods outing blueprint and silent mentor glance', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('First Woods Outing with Your Son');
    expect(el.querySelector('app-mentor-glance')).toBeTruthy();
    expect(el.textContent).toContain('Go / No-Go Spine');
  });

  it('switches cleanly to a completely different goal blueprint', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.componentInstance.store.selectGoal('calm-dinner-host');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain(
      'Host a Calm Dinner for Friends',
    );
  });

  it('classifies custom fears into constraint, contingency, or parked buckets', () => {
    expect(classifyCustomFear('What if there is no cell signal?').bucket).toBe('constraint');
    expect(classifyCustomFear('What if he gets a blister or is hungry?').bucket).toBe('contingency');
    expect(classifyCustomFear('Should I buy expensive hiking boots first?').bucket).toBe('parked');
  });
});
