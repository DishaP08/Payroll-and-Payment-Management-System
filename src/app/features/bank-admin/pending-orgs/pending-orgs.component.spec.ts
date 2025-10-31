import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PendingOrgsComponent } from './pending-orgs.component';

describe('PendingOrgsComponent', () => {
  let component: PendingOrgsComponent;
  let fixture: ComponentFixture<PendingOrgsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PendingOrgsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PendingOrgsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
