import { CUSTOMERS } from '../data/customer.data';
import { ORDERS } from '../data/order.data';
import { fail } from '../functions/fail.function';
import { nextId } from '../functions/next-id.function';
import { ok } from '../functions/ok.function';
import { queryRows } from '../functions/query.rows.function';
import { CustomerDto } from '../models/customer.dto';
import { Handler } from './handler';

/**
 * /customers
 *   GET     → página con q, sort, dir, page, pageSize
 *   GET :id → un cliente o 404
 *   POST    → 201 · 409 si el RUC ya existe
 *   PUT :id → reemplaza · 409 si el RUC es de otro cliente
 *   DELETE  → 204 sin cuerpo · 409 si el cliente tiene pedidos (se conserva el historial)
 */
export const customersHandler: Handler = (req, id) => {
  const body = req.body as Omit<CustomerDto, 'id'>;
  const index = id ? CUSTOMERS.findIndex((c) => c.id === id) : -1;
  if (id && index < 0) {
    return fail(req, 404, 'Cliente no encontrado');
  }

  const rucTaken = (ruc: string) => CUSTOMERS.some((c) => c.ruc === ruc && c.id !== id);

  switch (req.method) {
    case 'GET':
      return id
        ? ok(CUSTOMERS[index])
        : ok(queryRows(CUSTOMERS, req.params, ['ruc', 'name', 'email']));
    case 'POST': {
      if (rucTaken(body.ruc)) {
        return fail(req, 409, `Ya existe un cliente con RUC ${body.ruc}`);
      }
      const created: CustomerDto = { ...body, id: nextId('c') };
      CUSTOMERS.push(created);
      return ok(created, 201);
    }
    case 'PUT': {
      if (!id) {
        break;
      }
      if (rucTaken(body.ruc)) {
        return fail(req, 409, `Ya existe un cliente con RUC ${body.ruc}`);
      }
      CUSTOMERS[index] = { ...body, id };
      return ok(CUSTOMERS[index]);
    }
    case 'DELETE': {
      if (!id) {
        break;
      }
      const orders = ORDERS.filter((o) => o.customerId === id).length;
      if (orders) {
        return fail(
          req,
          409,
          `"${CUSTOMERS[index].name}" tiene ${orders} pedido(s) registrado(s). Márcalo como inactivo en lugar de eliminarlo.`,
        );
      }
      CUSTOMERS.splice(index, 1);
      return ok(null, 204);
    }
  }
  return fail(req, 405, 'Método no permitido');
};
