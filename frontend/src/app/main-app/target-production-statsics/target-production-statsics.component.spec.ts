import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TargetProductionStatsicsComponent } from './target-production-statsics.component';

describe('TargetProductionStatsicsComponent', () => {
  let component: TargetProductionStatsicsComponent;
  let fixture: ComponentFixture<TargetProductionStatsicsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TargetProductionStatsicsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TargetProductionStatsicsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
