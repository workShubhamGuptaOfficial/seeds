import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedAllDataMergeReportComponent } from './seed-all-data-merge-report.component';

describe('SeedAllDataMergeReportComponent', () => {
  let component: SeedAllDataMergeReportComponent;
  let fixture: ComponentFixture<SeedAllDataMergeReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedAllDataMergeReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedAllDataMergeReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
