import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ZsrmFinalizeDataBySdComponent } from './zsrm-finalize-data-by-sd.component';

describe('ZsrmFinalizeDataBySdComponent', () => {
  let component: ZsrmFinalizeDataBySdComponent;
  let fixture: ComponentFixture<ZsrmFinalizeDataBySdComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ZsrmFinalizeDataBySdComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ZsrmFinalizeDataBySdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
