import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllocationReportCropWiseComponent } from './allocation-report-crop-wise.component';

describe('AllocationReportCropWiseComponent', () => {
  let component: AllocationReportCropWiseComponent;
  let fixture: ComponentFixture<AllocationReportCropWiseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AllocationReportCropWiseComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AllocationReportCropWiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
