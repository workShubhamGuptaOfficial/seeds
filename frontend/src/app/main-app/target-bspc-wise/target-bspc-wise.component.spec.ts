import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TargetBspcWiseComponent } from './target-bspc-wise.component';

describe('TargetBspcWiseComponent', () => {
  let component: TargetBspcWiseComponent;
  let fixture: ComponentFixture<TargetBspcWiseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TargetBspcWiseComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TargetBspcWiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
