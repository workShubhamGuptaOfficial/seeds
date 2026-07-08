import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedDbtBenefinicaryOldDataComponent } from './seed-dbt-benefinicary-old-data.component';

describe('SeedDbtBenefinicaryOldDataBySdComponent', () => {
  let component: SeedDbtBenefinicaryOldDataComponent;
  let fixture: ComponentFixture<SeedDbtBenefinicaryOldDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedDbtBenefinicaryOldDataComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedDbtBenefinicaryOldDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
