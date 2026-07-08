import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BspcProductionReportComponent } from './bspc-production-report.component';

describe('BspcProductionReportComponent', () => {
  let component: BspcProductionReportComponent;
  let fixture: ComponentFixture<BspcProductionReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BspcProductionReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BspcProductionReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
