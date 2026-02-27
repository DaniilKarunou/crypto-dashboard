import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslatePipe } from '../../../../core/i18n/t.pipe';

@Component({
  selector: 'app-pagination-controls',
  standalone: true,
  imports: [AsyncPipe, TranslatePipe],
  templateUrl: './pagination-controls.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PaginationControlsComponent {
  @Input({ required: true }) pageIndex = 0;
  @Input({ required: true }) pageCount = 1;
  @Input({ required: true }) totalItems = 0;
  @Input({ required: true }) pageSize = 10;
  @Input() pageSizeOptions: number[] = [10, 20, 50];

  @Output() pageIndexChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();

  private pendingPageInput = '';

  first(): void {
    this.pageIndexChange.emit(0);
  }

  prev(): void {
    this.pageIndexChange.emit(Math.max(0, this.pageIndex - 1));
  }

  next(): void {
    this.pageIndexChange.emit(Math.min(this.pageCount - 1, this.pageIndex + 1));
  }

  last(): void {
    this.pageIndexChange.emit(Math.max(0, this.pageCount - 1));
  }

  setPageSize(value: string): void {
    const next = Number(value);
    if (!Number.isFinite(next) || next <= 0) {
      return;
    }

    this.pageSizeChange.emit(next);
  }

  setPageInput(value: string): void {
    this.pendingPageInput = value;
  }

  jump(): void {
    const numeric = Number(this.pendingPageInput);
    if (!Number.isFinite(numeric)) {
      return;
    }

    const targetIndex = Math.min(Math.max(0, Math.floor(numeric) - 1), this.pageCount - 1);
    this.pageIndexChange.emit(targetIndex);
  }

  canPrev(): boolean {
    return this.pageIndex > 0;
  }

  canNext(): boolean {
    return this.pageIndex < this.pageCount - 1;
  }

  rangeLabel(): string {
    if (this.totalItems < 0) {
      return `Showing up to ${this.pageSize} items`;
    }

    if (this.totalItems === 0) {
      return '0 items';
    }

    const start = this.pageIndex * this.pageSize + 1;
    const end = Math.min(this.totalItems, (this.pageIndex + 1) * this.pageSize);
    return `${start}–${end} of ${this.totalItems}`;
  }
}
