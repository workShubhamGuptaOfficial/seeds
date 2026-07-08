import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SrpCropWiseTrackingReportComponent } from './srp-crop-wise-tracking-report.component';

describe('SrpCropWiseTrackingReportComponent', () => {
  let component: SrpCropWiseTrackingReportComponent;
  let fixture: ComponentFixture<SrpCropWiseTrackingReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SrpCropWiseTrackingReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SrpCropWiseTrackingReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
