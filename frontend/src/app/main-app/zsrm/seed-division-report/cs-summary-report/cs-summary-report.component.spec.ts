import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CsSummaryReportComponent } from './cs-summary-report.component';

describe('CsSummaryReportComponent', () => {
  let component: CsSummaryReportComponent;
  let fixture: ComponentFixture<CsSummaryReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CsSummaryReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CsSummaryReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
