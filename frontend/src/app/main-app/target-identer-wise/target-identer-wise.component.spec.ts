import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TargetIdenterWiseComponent } from './target-identer-wise.component';

describe('TargetIdenterWiseComponent', () => {
  let component: TargetIdenterWiseComponent;
  let fixture: ComponentFixture<TargetIdenterWiseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TargetIdenterWiseComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TargetIdenterWiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
