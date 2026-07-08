import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReqavailabilityDashboardComponent } from './reqavailability-dashboard.component';

describe('ReqavailabilityDashboardComponent', () => {
  let component: ReqavailabilityDashboardComponent;
  let fixture: ComponentFixture<ReqavailabilityDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReqavailabilityDashboardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReqavailabilityDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
