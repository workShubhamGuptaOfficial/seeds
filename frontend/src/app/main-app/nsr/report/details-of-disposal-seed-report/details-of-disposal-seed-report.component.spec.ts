import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailsOfDisposalSeedReportComponent } from './details-of-disposal-seed-report.component';

describe('DetailsOfDisposalSeedReportComponent', () => {
  let component: DetailsOfDisposalSeedReportComponent;
  let fixture: ComponentFixture<DetailsOfDisposalSeedReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DetailsOfDisposalSeedReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailsOfDisposalSeedReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
