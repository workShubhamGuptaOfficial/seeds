import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CsDistributionComponent } from './cs-distribution.component';

describe('CsDistributionComponent', () => {
  let component: CsDistributionComponent;
  let fixture: ComponentFixture<CsDistributionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CsDistributionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CsDistributionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
