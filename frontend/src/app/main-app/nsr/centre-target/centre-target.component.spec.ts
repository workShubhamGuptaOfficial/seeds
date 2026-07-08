import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CentreTargetComponent } from './centre-target.component';

describe('CentreTargetComponent', () => {
  let component: CentreTargetComponent;
  let fixture: ComponentFixture<CentreTargetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CentreTargetComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CentreTargetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
