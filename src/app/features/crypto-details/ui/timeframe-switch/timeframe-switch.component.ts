import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CryptoTimeframe } from '../../data-access/crypto-details.facade';

export type TimeframeOptionVm = {
  value: CryptoTimeframe;
  label: string;
};

@Component({
  selector: 'app-timeframe-switch',
  standalone: true,
  templateUrl: './timeframe-switch.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TimeframeSwitchComponent {
  @Input({ required: true }) options: TimeframeOptionVm[] = [];
  @Input({ required: true }) selected: CryptoTimeframe = '24h';

  @Output() selectedChange = new EventEmitter<CryptoTimeframe>();

  select(value: CryptoTimeframe): void {
    this.selectedChange.emit(value);
  }

  isSelected(value: CryptoTimeframe): boolean {
    return this.selected === value;
  }
}
