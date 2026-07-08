import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CsQualitySeedRequirementAvailabilityComponent } from './cs-quality-seed-requirement-availability.component';

describe('CsQualitySeedRequirementAvailabilityComponent', () => {
  let component: CsQualitySeedRequirementAvailabilityComponent;
  let fixture: ComponentFixture<CsQualitySeedRequirementAvailabilityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CsQualitySeedRequirementAvailabilityComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CsQualitySeedRequirementAvailabilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
