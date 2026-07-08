import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListOfBreederSeedProductionCenterByPdpcReportComponent } from './list-of-breeder-seed-production-center-by-pdpc-report.component';

describe('ListOfBreederSeedProductionCenterByPdpcReportComponent', () => {
  let component: ListOfBreederSeedProductionCenterByPdpcReportComponent;
  let fixture: ComponentFixture<ListOfBreederSeedProductionCenterByPdpcReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListOfBreederSeedProductionCenterByPdpcReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListOfBreederSeedProductionCenterByPdpcReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
