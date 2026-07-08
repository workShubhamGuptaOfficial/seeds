import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TargetAchivSeedDivisionComponent } from './target-achiv-seed-division.component';

describe('TargetAchivSeedDivisionComponent', () => {
  let component: TargetAchivSeedDivisionComponent;
  let fixture: ComponentFixture<TargetAchivSeedDivisionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TargetAchivSeedDivisionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TargetAchivSeedDivisionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
