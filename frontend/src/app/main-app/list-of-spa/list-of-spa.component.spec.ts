import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListOfSpaComponent } from './list-of-spa.component';

describe('ListOfSpaComponent', () => {
  let component: ListOfSpaComponent;
  let fixture: ComponentFixture<ListOfSpaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListOfSpaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListOfSpaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
