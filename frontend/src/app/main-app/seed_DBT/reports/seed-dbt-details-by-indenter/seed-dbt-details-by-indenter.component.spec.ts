import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedDbtDetailsByIndenterComponent } from './seed-dbt-details-by-indenter.component';

describe('SeedDbtDetailsByIndenterComponent', () => {
  let component: SeedDbtDetailsByIndenterComponent;
  let fixture: ComponentFixture<SeedDbtDetailsByIndenterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedDbtDetailsByIndenterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedDbtDetailsByIndenterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
