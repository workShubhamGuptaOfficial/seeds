import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListOfProductionCenterCropAndVareityComponent } from './list-of-production-center-crop-and-vareity.component';

describe('ListOfProductionCenterCropAndVareityComponent', () => {
  let component: ListOfProductionCenterCropAndVareityComponent;
  let fixture: ComponentFixture<ListOfProductionCenterCropAndVareityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListOfProductionCenterCropAndVareityComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListOfProductionCenterCropAndVareityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
