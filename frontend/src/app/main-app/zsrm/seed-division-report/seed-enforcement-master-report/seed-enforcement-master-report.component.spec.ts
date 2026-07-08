import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedEnforcementMasterReportComponent } from './seed-enforcement-master-report.component';

describe('SeedEnforcementMasterReportComponent', () => {
  let component: SeedEnforcementMasterReportComponent;
  let fixture: ComponentFixture<SeedEnforcementMasterReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedEnforcementMasterReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedEnforcementMasterReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
