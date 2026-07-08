import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NsrMaintenanceClaimReportComponent } from './nsr-maintenance-claim-report.component';

describe('NsrMaintenanceClaimReportComponent', () => {
  let component: NsrMaintenanceClaimReportComponent;
  let fixture: ComponentFixture<NsrMaintenanceClaimReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NsrMaintenanceClaimReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NsrMaintenanceClaimReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
