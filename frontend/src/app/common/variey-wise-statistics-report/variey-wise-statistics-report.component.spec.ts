import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VarieyWiseStatisticsReportComponent } from './variey-wise-statistics-report.component';

describe('VarieyWiseStatisticsReportComponent', () => {
  let component: VarieyWiseStatisticsReportComponent;
  let fixture: ComponentFixture<VarieyWiseStatisticsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VarieyWiseStatisticsReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VarieyWiseStatisticsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
