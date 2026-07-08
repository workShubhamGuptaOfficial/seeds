import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NsrAchievementSscComponent } from './nsr-achievement-ssc.component';

describe('NsrAchievementSscComponent', () => {
  let component: NsrAchievementSscComponent;
  let fixture: ComponentFixture<NsrAchievementSscComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NsrAchievementSscComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NsrAchievementSscComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
