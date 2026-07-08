import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnindentedVarietyDataComponent } from './unindented-variety-data.component';

describe('UnindentedVarietyDataComponent', () => {
  let component: UnindentedVarietyDataComponent;
  let fixture: ComponentFixture<UnindentedVarietyDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UnindentedVarietyDataComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnindentedVarietyDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
