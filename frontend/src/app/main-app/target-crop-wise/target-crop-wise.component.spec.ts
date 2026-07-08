import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TargetCropWiseComponent } from './target-crop-wise.component';

describe('TargetCropWiseComponent', () => {
  let component: TargetCropWiseComponent;
  let fixture: ComponentFixture<TargetCropWiseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TargetCropWiseComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TargetCropWiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
