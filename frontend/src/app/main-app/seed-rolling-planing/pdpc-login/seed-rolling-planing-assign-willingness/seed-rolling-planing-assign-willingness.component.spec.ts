import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedRollingPlaningAssignWillingnessComponent } from './seed-rolling-planing-assign-willingness.component';

describe('SeedRollingPlaningAssignWillingnessComponent', () => {
  let component: SeedRollingPlaningAssignWillingnessComponent;
  let fixture: ComponentFixture<SeedRollingPlaningAssignWillingnessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedRollingPlaningAssignWillingnessComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedRollingPlaningAssignWillingnessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
