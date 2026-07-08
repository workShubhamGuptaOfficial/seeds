import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedEnforceDetailsComponent } from './seed-enforce-details.component';

describe('SeedEnforceDetailsComponent', () => {
  let component: SeedEnforceDetailsComponent;
  let fixture: ComponentFixture<SeedEnforceDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeedEnforceDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeedEnforceDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
