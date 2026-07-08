import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CsQualitySeedDivisionComponent } from './cs-quality-seed-division.component';

describe('CsQualitySeedDivisionComponent', () => {
  let component: CsQualitySeedDivisionComponent;
  let fixture: ComponentFixture<CsQualitySeedDivisionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CsQualitySeedDivisionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CsQualitySeedDivisionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
