import { Pipe, PipeTransform } from '@angular/core';

import { formatClock } from '../utils/match-mapper';

/** 754000 (ms depuis le début de la partie) → « 12:34 » */
@Pipe({ name: 'clock' })
export class ClockPipe implements PipeTransform {
  transform(ms: number): string {
    return formatClock(ms);
  }
}
