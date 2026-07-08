import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CsDistributionSeedDivisionComponent } from './cs-distribution-seed-division.component';

describe('CsDistributionSeedDivisionComponent', () => {
  let component: CsDistributionSeedDivisionComponent;
  let fixture: ComponentFixture<CsDistributionSeedDivisionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CsDistributionSeedDivisionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CsDistributionSeedDivisionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
