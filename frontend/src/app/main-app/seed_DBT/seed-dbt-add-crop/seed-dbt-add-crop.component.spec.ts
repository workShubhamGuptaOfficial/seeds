import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedDbtAddCropComponent } from './seed-dbt-add-crop.component';

describe('SeedDbtAddCropComponent', () => {
  let component: SeedDbtAddCropComponent;
  let fixture: ComponentFixture<SeedDbtAddCropComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedDbtAddCropComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedDbtAddCropComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
