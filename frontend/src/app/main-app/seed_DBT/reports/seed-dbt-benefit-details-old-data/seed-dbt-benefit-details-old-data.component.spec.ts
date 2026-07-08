import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedDbtBenefitDetailsOldDataComponent } from './seed-dbt-benefit-details-old-data.component';

describe('SeedDbtBenefitDetailsOldDataBySdComponent', () => {
  let component: SeedDbtBenefitDetailsOldDataComponent;
  let fixture: ComponentFixture<SeedDbtBenefitDetailsOldDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedDbtBenefitDetailsOldDataComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedDbtBenefitDetailsOldDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
