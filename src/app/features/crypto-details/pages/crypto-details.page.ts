import { AsyncPipe, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import { map } from 'rxjs';
import { CryptoDetailsFacade, CryptoTimeframe } from '../data-access/crypto-details.facade';
import { TimeframeOptionVm, TimeframeSwitchComponent } from '../ui/timeframe-switch/timeframe-switch.component';
import { TranslatePipe } from '../../../core/i18n/t.pipe';

@Component({
  standalone: true,
  templateUrl: './crypto-details.page.html',
  imports: [AsyncPipe, NgOptimizedImage, RouterLink, BaseChartDirective, TimeframeSwitchComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CryptoDetailsPage {
  private readonly route = inject(ActivatedRoute);
  private readonly facade = inject(CryptoDetailsFacade);

  readonly timeframeOptions: TimeframeOptionVm[] = [
    { value: '1h', label: '1h' },
    { value: '24h', label: '24h' },
    { value: '7d', label: '7d' }
  ];

  readonly header$ = this.facade.header$;
  readonly timeframe$ = this.facade.timeframe$;

  readonly chartVm$ = this.facade.chartState$.pipe(
    map((state) => {
      const label = this.labelFor(state.timeframe);
      const points = state.points;

      const data: ChartData<'line'> = {
        labels: points.map((p) => new Date(p.timestampMs).toLocaleTimeString()),
        datasets: [
          {
            data: points.map((p) => p.priceUsd),
            label,
            borderColor: '#38bdf8',
            backgroundColor: 'rgba(56, 189, 248, 0.15)',
        pointHitRadius: 10,
            pointHoverRadius: 4,
            hoverBackgroundColor: '#38bdf8',
            tension: 0.25,
            fill: true
          }
        ]
      };

      const options: ChartConfiguration<'line'>['options'] = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            intersect: false,
            mode: 'nearest',
            axis: 'x',
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            titleColor: '#94a3b8',
            bodyColor: '#f8fafc',
            borderColor: 'rgba(148, 163, 184, 0.2)',
            borderWidth: 1,
            padding: 10,
            callbacks: {
              label: (ctx) => {
                const val = ctx.parsed.y;
                if (val == null) return 'Price: —';
                return `Price: ${this.formatCompactUsd(val)}`;
              }
            }
          }
        },
        interaction: {
          intersect: false,
          mode: 'nearest',
          axis: 'x'
        },
        scales: {
          x: {
            ticks: {
              maxTicksLimit: 6,
              color: '#94a3b8'
            },
            grid: {
              color: 'rgba(148, 163, 184, 0.15)'
            }
          },
          y: {
            ticks: {
              color: '#94a3b8',
              callback: (val) => this.formatCompactNumber(Number(val))
            },
            grid: {
              color: 'rgba(148, 163, 184, 0.15)'
            }
          }
        }
      };

      return { data, options };
    })
  );

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.facade.setCoinId(id);
    }

    this.route.paramMap.subscribe((params) => {
      const next = params.get('id');
      if (next) {
        this.facade.setCoinId(next);
      }
    });
  }

  setTimeframe(timeframe: CryptoTimeframe): void {
    this.facade.setTimeframe(timeframe);
  }

  formatUsd(value: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }

  formatPercent(value: number | null): string {
    if (value === null) {
      return '—';
    }

    return `${value.toFixed(2)}%`;
  }

  percentColorClass(value: number | null): string {
    if (value === null) {
      return 'text-slate-500 dark:text-slate-300';
    }

    return value >= 0 ? 'text-emerald-600 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-300';
  }

  formatCompactNumber(value: number): string {
    if (value === 0) return '0';
    const abs = Math.abs(value);
    if (abs >= 1e9) return (value / 1e9).toFixed(2) + 'B';
    if (abs >= 1e6) return (value / 1e6).toFixed(2) + 'M';
    if (abs >= 1e3) return (value / 1e3).toFixed(2) + 'k';
    if (abs < 0.01) return value.toExponential(2);
    return value.toFixed(abs < 1 ? 4 : 2);
  }

  formatCompactUsd(value: number): string {
    if (value === 0) return '$0';
    const abs = Math.abs(value);
    if (abs >= 1e9) return '$' + (value / 1e9).toFixed(2) + 'B';
    if (abs >= 1e6) return '$' + (value / 1e6).toFixed(2) + 'M';
    if (abs >= 1e3) return '$' + (value / 1e3).toFixed(2) + 'k';
    if (abs < 0.01) return '$' + value.toExponential(2);
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }

  private labelFor(timeframe: CryptoTimeframe): string {
    switch (timeframe) {
      case '1h':
        return 'Last 24h (zoom in: 1h)';
      case '24h':
        return 'Last 24h';
      case '7d':
        return 'Last 7d';
    }
  }
}
