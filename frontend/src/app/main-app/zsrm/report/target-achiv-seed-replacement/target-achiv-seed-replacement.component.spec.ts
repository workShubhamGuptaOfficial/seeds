import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TargetAchivSeedReplacementComponent } from './target-achiv-seed-replacement.component';

describe('TargetAchivSeedReplacementComponent', () => {
  let component: TargetAchivSeedReplacementComponent;
  let fixture: ComponentFixture<TargetAchivSeedReplacementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TargetAchivSeedReplacementComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TargetAchivSeedReplacementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
