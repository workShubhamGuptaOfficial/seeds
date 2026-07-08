import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedAllDataMergeReportBspcComponent } from './seed-all-data-merge-report-bspc.component';

describe('SeedAllDataMergeReportBspcComponent', () => {
  let component: SeedAllDataMergeReportBspcComponent;
  let fixture: ComponentFixture<SeedAllDataMergeReportBspcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedAllDataMergeReportBspcComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedAllDataMergeReportBspcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
