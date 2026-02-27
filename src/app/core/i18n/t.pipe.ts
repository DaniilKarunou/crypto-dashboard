import { Pipe, PipeTransform, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { I18nService } from './i18n.service';

@Pipe({
  name: 't',
  standalone: true,
  pure: true
})
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(key: string): Observable<string> {
    return this.i18n.translate$(key);
  }
}
