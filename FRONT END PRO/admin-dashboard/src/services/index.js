import { api } from './api.js';

export const productService = {
  list: () => api.get('/products'),
  create: (product) => api.post('/products', product),
  update: (id, product) => api.put(`/products/${id}`, product),
  remove: (id) => api.delete(`/products/${id}`),
};

export const customerService = {
  list: () => api.get('/customers'),
  create: (customer) => api.post('/customers', customer),
  update: (id, customer) => api.put(`/customers/${id}`, customer),
  remove: (id) => api.delete(`/customers/${id}`),
};

export const orderService = {
  list: () => api.get('/orders?_sort=date,id&_order=desc,desc'),
  create: (order) => api.post('/orders', order),
  updateStatus: (id, status) => api.patch(`/orders/${id}`, { status }),
  remove: (id) => api.delete(`/orders/${id}`),
};

// Combined loader (module-level so its identity never changes)
export const loadAll = async () => {
  const [products, orders, customers] = await Promise.all([
    productService.list(),
    orderService.list(),
    customerService.list(),
  ]);
  return { products, orders, customers };
};
