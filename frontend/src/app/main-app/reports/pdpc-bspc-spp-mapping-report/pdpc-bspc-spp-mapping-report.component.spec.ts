import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PdpcBspcSppMappingReportComponent } from './pdpc-bspc-spp-mapping-report.component';

describe('PdpcBspcSppMappingReportComponent', () => {
  let component: PdpcBspcSppMappingReportComponent;
  let fixture: ComponentFixture<PdpcBspcSppMappingReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PdpcBspcSppMappingReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PdpcBspcSppMappingReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
