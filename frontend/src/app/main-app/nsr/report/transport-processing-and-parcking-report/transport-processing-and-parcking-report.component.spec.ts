import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransportProcessingAndParckingReportComponent } from './transport-processing-and-parcking-report.component';

describe('TransportProcessingAndParckingReportComponent', () => {
  let component: TransportProcessingAndParckingReportComponent;
  let fixture: ComponentFixture<TransportProcessingAndParckingReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransportProcessingAndParckingReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransportProcessingAndParckingReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
