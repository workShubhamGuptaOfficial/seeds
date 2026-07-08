import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FsRequiredmentReportSeedDivisionComponent } from './fs-requiredment-report-seed-division.component';

describe('FsRequiredmentReportSeedDivisionComponent', () => {
  let component: FsRequiredmentReportSeedDivisionComponent;
  let fixture: ComponentFixture<FsRequiredmentReportSeedDivisionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FsRequiredmentReportSeedDivisionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FsRequiredmentReportSeedDivisionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
