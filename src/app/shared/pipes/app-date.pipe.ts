import { DatePipe } from '@angular/common';
import { LOCALE_ID, Pipe, PipeTransform, inject } from '@angular/core';

/** Fecha con el formato de la app: {{ order.createdAt | appDate }} → 05/12/2026 14:30 */
@Pipe({ name: 'appDate' })
export class AppDatePipe implements PipeTransform {
  private readonly datePipe = new DatePipe(inject(LOCALE_ID));

  transform(
    value: Date | string | number | null | undefined,
    format = 'dd/MM/yyyy HH:mm',
    timezone?: string,
  ): string | null {
    if (!value) {
      return null;
    }
    return this.datePipe.transform(value, format, timezone);
  }
}
