import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RejectedVarietyDataComponent } from './rejected-variety-data.component';

describe('RejectedVarietyDataComponent', () => {
  let component: RejectedVarietyDataComponent;
  let fixture: ComponentFixture<RejectedVarietyDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RejectedVarietyDataComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RejectedVarietyDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
