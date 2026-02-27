import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs/operators';
import { ThemeService } from './core/theme/theme.service';
import { I18nService, LanguageCode } from './core/i18n/i18n.service';
import { TranslatePipe } from './core/i18n/t.pipe';

@Component({
  selector: 'app-root',
  imports: [AsyncPipe, RouterOutlet, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './app.component.html'
})
export class AppComponent {
  private readonly theme = inject(ThemeService);
  readonly i18n = inject(I18nService);

  readonly langUpper$ = this.i18n.vm$.pipe(map(vm => vm.lang.toUpperCase()));

  toggleTheme(): void {
    this.theme.toggle();
  }

  toggleLanguage(): void {
    let current: LanguageCode = 'en';
    this.i18n.vm$.subscribe(vm => current = vm.lang).unsubscribe();
    this.i18n.setLanguage(current === 'en' ? 'pl' : 'en');
  }
}
