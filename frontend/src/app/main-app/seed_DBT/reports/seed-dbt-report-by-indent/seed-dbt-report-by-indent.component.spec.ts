import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedDbtReportByIndentComponent } from './seed-dbt-report-by-indent.component';

describe('SeedDbtReportByIndentComponent', () => {
  let component: SeedDbtReportByIndentComponent;
  let fixture: ComponentFixture<SeedDbtReportByIndentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedDbtReportByIndentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedDbtReportByIndentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
