import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConversionOfFoundationSeedCertifiedCropWiseComponent } from './conversion-of-foundation-seed-certified-crop-wise.component';

describe('ConversionOfFoundationSeedCertifiedCropWiseComponent', () => {
  let component: ConversionOfFoundationSeedCertifiedCropWiseComponent;
  let fixture: ComponentFixture<ConversionOfFoundationSeedCertifiedCropWiseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConversionOfFoundationSeedCertifiedCropWiseComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConversionOfFoundationSeedCertifiedCropWiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
