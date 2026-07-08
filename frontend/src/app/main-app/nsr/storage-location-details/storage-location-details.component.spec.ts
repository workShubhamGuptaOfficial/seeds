import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StorageLocationDetailsComponent } from './storage-location-details.component';

describe('StorageLocationDetailsComponent', () => {
  let component: StorageLocationDetailsComponent;
  let fixture: ComponentFixture<StorageLocationDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StorageLocationDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StorageLocationDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
