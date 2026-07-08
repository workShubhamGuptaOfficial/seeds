import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConversionOfFoundationSeedCertifiedComponent } from './conversion-of-foundation-seed-certified.component';

describe('ConversionOfFoundationSeedCertifiedComponent', () => {
  let component: ConversionOfFoundationSeedCertifiedComponent;
  let fixture: ComponentFixture<ConversionOfFoundationSeedCertifiedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConversionOfFoundationSeedCertifiedComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConversionOfFoundationSeedCertifiedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
