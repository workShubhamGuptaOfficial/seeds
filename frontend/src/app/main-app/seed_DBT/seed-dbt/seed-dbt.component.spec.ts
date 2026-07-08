import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedDbtComponent } from './seed-dbt.component';

describe('SeedDbtComponent', () => {
  let component: SeedDbtComponent;
  let fixture: ComponentFixture<SeedDbtComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedDbtComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedDbtComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
