import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslatePipe } from '../../../../core/i18n/t.pipe';

@Component({
  selector: 'app-list-pagination-controls',
  standalone: true,
  imports: [AsyncPipe, TranslatePipe],
  templateUrl: './pagination-controls.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ListPaginationControlsComponent {
  @Input({ required: true }) pageIndex = 0;
  @Input({ required: true }) pageCount = 1;

  @Output() pageIndexChange = new EventEmitter<number>();

  prev(): void {
    this.pageIndexChange.emit(Math.max(0, this.pageIndex - 1));
  }

  next(): void {
    this.pageIndexChange.emit(Math.min(this.pageCount - 1, this.pageIndex + 1));
  }

  canPrev(): boolean {
    return this.pageIndex > 0;
  }

  canNext(): boolean {
    return this.pageIndex < this.pageCount - 1;
  }
}
