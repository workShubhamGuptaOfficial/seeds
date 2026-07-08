import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransportAndPackingChargesComponent } from './transport-and-packing-charges.component';

describe('TransportAndPackingChargesComponent', () => {
  let component: TransportAndPackingChargesComponent;
  let fixture: ComponentFixture<TransportAndPackingChargesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransportAndPackingChargesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransportAndPackingChargesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
