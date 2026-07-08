import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductionDetailReportComponent } from './production-detail-report.component';

describe('ProductionDetailReportComponent', () => {
  let component: ProductionDetailReportComponent;
  let fixture: ComponentFixture<ProductionDetailReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProductionDetailReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductionDetailReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
