import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndenterLiftingReportComponent } from './indenter-lifting-report.component';

describe('IndenterLiftingReportComponent', () => {
  let component: IndenterLiftingReportComponent;
  let fixture: ComponentFixture<IndenterLiftingReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndenterLiftingReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IndenterLiftingReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
