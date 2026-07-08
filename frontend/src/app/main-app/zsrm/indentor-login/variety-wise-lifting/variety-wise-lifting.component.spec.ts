import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VarietyWiseLiftingComponent } from './variety-wise-lifting.component';

describe('VarietyWiseLiftingComponent', () => {
  let component: VarietyWiseLiftingComponent;
  let fixture: ComponentFixture<VarietyWiseLiftingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VarietyWiseLiftingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VarietyWiseLiftingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
