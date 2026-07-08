import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SrpOldDataReportComponent } from './srp-old-data-report.component';

describe('SrpOldDataReportComponent', () => {
  let component: SrpOldDataReportComponent;
  let fixture: ComponentFixture<SrpOldDataReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SrpOldDataReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SrpOldDataReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
