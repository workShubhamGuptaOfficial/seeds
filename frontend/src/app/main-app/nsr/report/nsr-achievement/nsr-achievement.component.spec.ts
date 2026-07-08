import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NsrAchievementComponent } from './nsr-achievement.component';

describe('NsrAchievementComponent', () => {
  let component: NsrAchievementComponent;
  let fixture: ComponentFixture<NsrAchievementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NsrAchievementComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NsrAchievementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
