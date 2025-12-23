import { test, expect, request } from '@playwright/test';

class WeatherApiClient {
  constructor(private requestContext: any) {}

  async getWeatherByCity(city: string) {
    return this.requestContext.get(`/data/2.5/weather?q=${city}`);
  }

  async getWeatherByCoordinates(lat: number, lon: number) {
    return this.requestContext.get(`/data/2.5/weather?lat=${lat}&lon=${lon}`);
  }
}

test.describe('OpenWeather API - Weather (Mockeado)', () => {
  let apiClient: WeatherApiClient;

  test.beforeAll(async () => {
    const requestContext = await request.newContext({
      baseURL: 'https://api.openweathermap.org',
    });

    apiClient = new WeatherApiClient(requestContext);
  });

  test('Obtener información del clima por nombre de ciudad', async ({ page }) => {
    await page.route('**/data/2.5/weather?q=London', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          name: 'London',
          weather: [{ main: 'Clouds', description: 'broken clouds' }],
          main: { temp: 15 },
        }),
      })
    );

    const response = await apiClient.getWeatherByCity('London');
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.name).toBe('London');
    expect(body.weather[0]).toHaveProperty('main');
  });

  test('Obtener información del clima por latitud y longitud', async ({ page }) => {
    await page.route('**/data/2.5/weather?lat=40.71&lon=-74.01', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          coord: { lat: 40.71, lon: -74.01 },
          weather: [{ main: 'Clear' }],
          main: { temp: 20 },
        }),
      })
    );

    const response = await apiClient.getWeatherByCoordinates(40.71, -74.01);
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.coord.lat).toBe(40.71);
    expect(body.coord.lon).toBe(-74.01);
  });

  test('Obtener información del clima en formato JSON', async ({ page }) => {
    await page.route('**/data/2.5/weather?q=Paris', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          name: 'Paris',
          main: { temp: 18 },
        }),
      })
    );

    const response = await apiClient.getWeatherByCity('Paris');
    expect(response.headers()['content-type']).toContain('application/json');
  });

  test('Obtener información del clima en formato XML', async ({ page }) => {
    await page.route('**/data/2.5/weather?q=Rome&mode=xml', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/xml',
        body: `
          <current>
            <city name="Rome"/>
            <temperature value="22"/>
            <weather value="sunny"/>
          </current>
        `,
      })
    );

    const response = await (await request.newContext()).get (
      'https://api.openweathermap.org/data/2.5/weather?q=Rome&mode=xml'
    );

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/xml');

    const body = await response.text();
    expect(body).toContain('<city name="Rome"');
  });
});
