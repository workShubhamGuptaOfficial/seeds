import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedAvailabilityCropWiseComponent } from './seed-availability-crop-wise.component';

describe('SeedAvailabilityCropWiseComponent', () => {
  let component: SeedAvailabilityCropWiseComponent;
  let fixture: ComponentFixture<SeedAvailabilityCropWiseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedAvailabilityCropWiseComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedAvailabilityCropWiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
