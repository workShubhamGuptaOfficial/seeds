import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SrpWillingnessStatusComponent } from './srp-willingness-status.component';

describe('SrpWillingnessStatusComponent', () => {
  let component: SrpWillingnessStatusComponent;
  let fixture: ComponentFixture<SrpWillingnessStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SrpWillingnessStatusComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SrpWillingnessStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
