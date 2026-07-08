import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedAllDataMergeReportVarietyComponent } from './seed-all-data-merge-report-variety.component';

describe('SeedAllDataMergeReportVarietyComponent', () => {
  let component: SeedAllDataMergeReportVarietyComponent;
  let fixture: ComponentFixture<SeedAllDataMergeReportVarietyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedAllDataMergeReportVarietyComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedAllDataMergeReportVarietyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
