import { test, expect, request } from '@playwright/test';

class PetstoreApiClient {
  constructor(private requestContext: any) {}

  async getOrderById(orderId: number) {
    return this.requestContext.get(`/store/order/${orderId}`);
  }

  async deleteOrder(orderId: number) {
    return this.requestContext.delete(`/store/order/${orderId}`);
  }

  async getInventory() {
    return this.requestContext.get(`/store/inventory`);
  }
}

test.describe('Petstore API - Orders (Mockeado)', () => {
  let apiClient: PetstoreApiClient;

  test.beforeAll(async ({ playwright }) => {
    const requestContext = await request.newContext({
      baseURL: 'https://petstore.swagger.io/v2',
    });

    apiClient = new PetstoreApiClient(requestContext);
  });

  test('Consultar orden de compra', async ({ page }) => {
    await page.route('**/store/order/5', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 5,
          petId: 100,
          quantity: 1,
          status: 'placed',
        }),
      })
    );

    const response = await apiClient.getOrderById(5);
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.id).toBe(5);
    expect(body.status).toBe('placed');
  });

  test('Buscar orden creada (orden 10)', async ({ page }) => {
    await page.route('**/store/order/10', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 10,
          petId: 200,
          quantity: 2,
          status: 'approved',
        }),
      })
    );

    const response = await apiClient.getOrderById(10);
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.id).toBe(10);
    expect(body.status).toBe('approved');
  });

  test('Verificar el inventario de ventas', async ({ page }) => {
    await page.route('**/store/inventory', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          placed: 5,
          approved: 3,
          delivered: 7,
        }),
      })
    );

    const response = await apiClient.getInventory();
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('placed');
    expect(body).toHaveProperty('approved');
    expect(body).toHaveProperty('delivered');
  });

  test('Eliminar una orden de compra', async ({ page }) => {
    await page.route('**/store/order/6', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Order deleted' }),
      })
    );

    const response = await apiClient.deleteOrder(6);
    expect(response.status()).toBe(200);
  });
});
