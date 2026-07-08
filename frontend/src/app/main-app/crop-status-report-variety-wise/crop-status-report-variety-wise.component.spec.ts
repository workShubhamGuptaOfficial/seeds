import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CropStatusReportVarietyWiseComponent } from './crop-status-report-variety-wise.component';

describe('CropStatusReportVarietyWiseComponent', () => {
  let component: CropStatusReportVarietyWiseComponent;
  let fixture: ComponentFixture<CropStatusReportVarietyWiseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CropStatusReportVarietyWiseComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CropStatusReportVarietyWiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
