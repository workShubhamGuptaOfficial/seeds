import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedRollingWillingnessBspcComponent } from './seed-rolling-willingness-bspc.component';

describe('SeedRollingWillingnessBspcComponent', () => {
  let component: SeedRollingWillingnessBspcComponent;
  let fixture: ComponentFixture<SeedRollingWillingnessBspcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedRollingWillingnessBspcComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedRollingWillingnessBspcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
