import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedDbtDetailsSdReportComponent } from './seed-dbt-details-sd-report.component';

describe('SeedDbtDetailsSdReportComponent', () => {
  let component: SeedDbtDetailsSdReportComponent;
  let fixture: ComponentFixture<SeedDbtDetailsSdReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedDbtDetailsSdReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedDbtDetailsSdReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
