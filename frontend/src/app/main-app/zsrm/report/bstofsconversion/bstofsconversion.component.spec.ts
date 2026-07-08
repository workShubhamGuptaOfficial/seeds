import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BstofsconversionComponent } from './bstofsconversion.component';

describe('BstofsconversionComponent', () => {
  let component: BstofsconversionComponent;
  let fixture: ComponentFixture<BstofsconversionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BstofsconversionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BstofsconversionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
