import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CentreTargetReportComponent } from './centre-target-report.component';

describe('CentreTargetReportComponent', () => {
  let component: CentreTargetReportComponent;
  let fixture: ComponentFixture<CentreTargetReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CentreTargetReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CentreTargetReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
