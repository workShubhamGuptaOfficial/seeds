import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StorageLocationDetailsReportComponent } from './storage-location-details-report.component';

describe('StorageLocationDetailsReportComponent', () => {
  let component: StorageLocationDetailsReportComponent;
  let fixture: ComponentFixture<StorageLocationDetailsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StorageLocationDetailsReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StorageLocationDetailsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
