import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TiendaCercanaPage } from './tienda-cercana.page';

describe('TiendaCercanaPage', () => {
  let component: TiendaCercanaPage;
  let fixture: ComponentFixture<TiendaCercanaPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(TiendaCercanaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
