import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckMessageAndOtpComponent } from './check-message-and-otp.component';

describe('CheckMessageAndOtpComponent', () => {
  let component: CheckMessageAndOtpComponent;
  let fixture: ComponentFixture<CheckMessageAndOtpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CheckMessageAndOtpComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CheckMessageAndOtpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
