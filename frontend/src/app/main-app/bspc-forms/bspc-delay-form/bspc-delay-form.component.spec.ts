import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BspcDelayFormComponent } from './bspc-delay-form.component';

describe('BspcDelayFormComponent', () => {
  let component: BspcDelayFormComponent;
  let fixture: ComponentFixture<BspcDelayFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BspcDelayFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BspcDelayFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
