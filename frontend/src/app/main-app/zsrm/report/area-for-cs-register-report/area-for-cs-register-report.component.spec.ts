import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AreaForCsRegisterReportComponent } from './area-for-cs-register-report.component';

describe('AreaForCsRegisterReportComponent', () => {
  let component: AreaForCsRegisterReportComponent;
  let fixture: ComponentFixture<AreaForCsRegisterReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AreaForCsRegisterReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AreaForCsRegisterReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
