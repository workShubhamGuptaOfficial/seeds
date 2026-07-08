import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedEnforcementReportComponent } from './seed-enforcement-report.component';

describe('SeedEnforcementReportComponent', () => {
  let component: SeedEnforcementReportComponent;
  let fixture: ComponentFixture<SeedEnforcementReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedEnforcementReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedEnforcementReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
