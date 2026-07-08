import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SrpVarietywiseProgressReportComponent } from './srp-varietywise-progress-report.component';

describe('SrpVarietywiseProgressReportComponent', () => {
  let component: SrpVarietywiseProgressReportComponent;
  let fixture: ComponentFixture<SrpVarietywiseProgressReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SrpVarietywiseProgressReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SrpVarietywiseProgressReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
