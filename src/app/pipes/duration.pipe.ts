import { Pipe, PipeTransform } from '@angular/core';

/** 1934 (secondes) → « 32 min 14 s » */
@Pipe({ name: 'duration' })
export class DurationPipe implements PipeTransform {
  transform(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    return `${minutes} min ${String(seconds % 60).padStart(2, '0')} s`;
  }
}
