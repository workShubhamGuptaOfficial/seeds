import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedRollingPlaningCropWiseReportComponent } from './seed-rolling-planing-crop-wise-report.component';

describe('SeedRollingPlaningCropWiseReportComponent', () => {
  let component: SeedRollingPlaningCropWiseReportComponent;
  let fixture: ComponentFixture<SeedRollingPlaningCropWiseReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedRollingPlaningCropWiseReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedRollingPlaningCropWiseReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
