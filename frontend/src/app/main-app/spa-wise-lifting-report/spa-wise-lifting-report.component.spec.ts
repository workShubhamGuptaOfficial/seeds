import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpaWiseLiftingReportComponent } from './spa-wise-lifting-report.component';

describe('SpaWiseLiftingReportComponent', () => {
  let component: SpaWiseLiftingReportComponent;
  let fixture: ComponentFixture<SpaWiseLiftingReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SpaWiseLiftingReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpaWiseLiftingReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
