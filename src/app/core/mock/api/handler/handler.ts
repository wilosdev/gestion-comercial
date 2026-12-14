import { HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';

/** Tipo común de los handlers: uno por recurso. `id` es null en /recurso y el id en /recurso/:id. */
export type Handler = (
  req: HttpRequest<unknown>,
  id: string | null,
) => Observable<HttpResponse<unknown>>;
