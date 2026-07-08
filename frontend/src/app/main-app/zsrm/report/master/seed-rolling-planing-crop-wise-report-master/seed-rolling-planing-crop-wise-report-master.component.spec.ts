import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedRollingPlaningCropWiseReportMasterComponent } from './seed-rolling-planing-crop-wise-report-master.component';

describe('SeedRollingPlaningCropWiseReportMasterComponent', () => {
  let component: SeedRollingPlaningCropWiseReportMasterComponent;
  let fixture: ComponentFixture<SeedRollingPlaningCropWiseReportMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedRollingPlaningCropWiseReportMasterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedRollingPlaningCropWiseReportMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
