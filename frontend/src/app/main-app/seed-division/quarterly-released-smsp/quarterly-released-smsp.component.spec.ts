import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuarterlyReleasedSmspComponent } from './quarterly-released-smsp.component';

describe('QuarterlyReleasedSmspComponent', () => {
  let component: QuarterlyReleasedSmspComponent;
  let fixture: ComponentFixture<QuarterlyReleasedSmspComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ QuarterlyReleasedSmspComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuarterlyReleasedSmspComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
