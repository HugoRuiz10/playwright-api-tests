import { test, expect, request } from '@playwright/test';

// Cliente API para JsonPlaceholder
class ApiClient {
  constructor(private requestContext: any) {}

  async getUserById(id: number) {
    return this.requestContext.get(`/users/${id}`);
  }

  async updateUser(id: number, data: object) {
    return this.requestContext.put(`/users/${id}`, { data });
  }

  async deleteUser(id: number) {
    return this.requestContext.delete(`/users/${id}`);
  }

  async getAllUsers() {
    return this.requestContext.get('/users');
  }
}

test.describe('JsonPlaceholder API - Users', () => {
  let apiClient: ApiClient;
  const userId = 1; // ID válido en JsonPlaceholder

  test.beforeAll(async () => {
    const requestContext = await request.newContext({
      baseURL: 'https://jsonplaceholder.typicode.com',
    });
    apiClient = new ApiClient(requestContext);
  });

  test('Consultar un usuario por ID', async () => {
    const response = await apiClient.getUserById(userId);
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.id).toBe(userId);
    expect(body).toHaveProperty('name');
    expect(body).toHaveProperty('email');
    expect(body).toHaveProperty('username');
  });

  test('Actualizar un usuario y verificar la respuesta', async () => {
    const newData = { name: 'Hugo Ruiz', username: 'hugoQA' };
    const response = await apiClient.updateUser(userId, newData);
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('name', newData.name);
    expect(body).toHaveProperty('username', newData.username);
  });

  test('Eliminar un usuario', async () => {
    const response = await apiClient.deleteUser(userId);
    expect(response.status()).toBe(200); // JsonPlaceholder devuelve 200 para DELETE
  });

  test('Verificar que se obtiene la lista de usuarios', async () => {
    const response = await apiClient.getAllUsers();
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(Array.isArray(body)).toBeTruthy();
  });
});
