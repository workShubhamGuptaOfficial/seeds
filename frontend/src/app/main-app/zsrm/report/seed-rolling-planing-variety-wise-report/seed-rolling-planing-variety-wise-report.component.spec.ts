import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedRollingPlaningVarietyWiseReportComponent } from './seed-rolling-planing-variety-wise-report.component';

describe('SeedRollingPlaningVarietyWiseReportComponent', () => {
  let component: SeedRollingPlaningVarietyWiseReportComponent;
  let fixture: ComponentFixture<SeedRollingPlaningVarietyWiseReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedRollingPlaningVarietyWiseReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedRollingPlaningVarietyWiseReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
