import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Product } from './interfaces';
import { ProductsService } from './services';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'products';

  products: Product[] = [];
  entriesCurrentProduct: [string, unknown][] = [];

  hidden: boolean = true;

  private subscription: Subscription = new Subscription();

  private windowInnerHeight = document.documentElement.clientHeight;
  cardInnerHeight = this.windowInnerHeight - 68 + 'px';
  tableInnerHeight = this.windowInnerHeight - 174 + 'px';
  tableInnerHeightWithButton = this.windowInnerHeight - 220 + 'px';

  displayedColumnsSideLeft: string[] = ['position', 'name'];
  displayedColumnsSideRight: string[] = ['property', 'value'];

  constructor(private productsService: ProductsService) {}

  ngOnInit(): void {
    this.subscription.add(this.getProducts());
  }

  private getProducts(): Subscription {
    return this.productsService.getProducts().subscribe({
      next: (objects: Product[]) => {
        this.products = objects;
      },
      error: (err) => {
        console.error('Ошибка при получении DATA.json:', err);
      },
    });
  }

  private returnToStartState(): void {
    const trNodes = document.getElementsByTagName('tr');

    for (const tr of Array.from(trNodes)) {
      tr.classList.remove('row-is-clicked');
    }
  }

  setKeyValueObject(object: Product): void {
    this.entriesCurrentProduct = Object.entries(object)
      .filter(([key]) => key !== 'ProductId' && key !== 'ProductDescription')
      .map(([key, value]) => [key, value ?? "it's unknown"]);
  }

  private onDocumentClick = (event: MouseEvent): void => {
    const target = event.target as HTMLElement | null;

    if (!target?.closest('tr[mat-row], mat-card')) {
      this.returnToStartState();
    }
  };

  clickOnRows(event: Event, row: Product): void {
    this.returnToStartState();

    const tableRow = event.currentTarget as HTMLElement | null;
    tableRow?.classList.add('row-is-clicked');

    this.setKeyValueObject(row);
    this.hidden = false;

    document.removeEventListener('click', this.onDocumentClick);
    document.addEventListener('click', this.onDocumentClick);
  }

  close(): void {
    this.hidden = true;
    this.returnToStartState();
    document.removeEventListener('click', this.onDocumentClick);
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
    document.removeEventListener('click', this.onDocumentClick);
  }
}
