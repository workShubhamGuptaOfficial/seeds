import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedRollingPlaningVarietyWiseReportMasterComponent } from './seed-rolling-planing-variety-wise-report-master.component';

describe('SeedRollingPlaningVarietyWiseReportMasterComponent', () => {
  let component: SeedRollingPlaningVarietyWiseReportMasterComponent;
  let fixture: ComponentFixture<SeedRollingPlaningVarietyWiseReportMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedRollingPlaningVarietyWiseReportMasterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedRollingPlaningVarietyWiseReportMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
