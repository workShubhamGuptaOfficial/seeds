import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FsSummaryReportComponent } from './fs-summary-report.component';

describe('FsSummaryReportComponent', () => {
  let component: FsSummaryReportComponent;
  let fixture: ComponentFixture<FsSummaryReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FsSummaryReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FsSummaryReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
