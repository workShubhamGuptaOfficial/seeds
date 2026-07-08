import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedDbtReportComponent } from './seed-dbt-report.component';

describe('SeedDbtReportComponent', () => {
  let component: SeedDbtReportComponent;
  let fixture: ComponentFixture<SeedDbtReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedDbtReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedDbtReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
