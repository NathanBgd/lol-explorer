import { Component, input, output } from '@angular/core';

/**
 * Pagination « plus récentes / plus anciennes ».
 * L'API ne donne pas le nombre total de parties, seulement s'il en reste (hasNext).
 */
@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.html',
  styleUrl: './pagination.css',
})
export class Pagination {
  page = input.required<number>();
  hasNext = input.required<boolean>();
  pageChange = output<number>();
}
