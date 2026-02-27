import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslatePipe } from '../../../../core/i18n/t.pipe';

@Component({
  selector: 'app-search-input',
  standalone: true,
  imports: [AsyncPipe, TranslatePipe],
  templateUrl: './search-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SearchInputComponent {
  @Input({ required: true }) value = '';
  @Output() valueChange = new EventEmitter<string>();

  setValue(next: string): void {
    this.valueChange.emit(next);
  }
}
