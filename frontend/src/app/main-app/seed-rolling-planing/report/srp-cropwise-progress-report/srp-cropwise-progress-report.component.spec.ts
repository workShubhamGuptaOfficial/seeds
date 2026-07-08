import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SrpCropwiseProgressReportComponent } from './srp-cropwise-progress-report.component';

describe('SrpCropwiseProgressReportComponent', () => {
  let component: SrpCropwiseProgressReportComponent;
  let fixture: ComponentFixture<SrpCropwiseProgressReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SrpCropwiseProgressReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SrpCropwiseProgressReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
