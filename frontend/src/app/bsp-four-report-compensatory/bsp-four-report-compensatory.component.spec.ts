import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BspFourReportCompensatoryComponent } from './bsp-four-report-compensatory.component';

describe('BspFourReportCompensatoryComponent', () => {
  let component: BspFourReportCompensatoryComponent;
  let fixture: ComponentFixture<BspFourReportCompensatoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BspFourReportCompensatoryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BspFourReportCompensatoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
