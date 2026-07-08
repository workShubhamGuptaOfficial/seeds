import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndenterDashboardComponent } from './indenter-dashboard.component';

describe('IndenterDashboardComponent', () => {
  let component: IndenterDashboardComponent;
  let fixture: ComponentFixture<IndenterDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndenterDashboardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IndenterDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
