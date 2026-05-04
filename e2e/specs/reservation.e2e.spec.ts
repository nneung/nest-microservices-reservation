/// <reference types="jest" />

describe('Reservations Service', () => {
  const user = {
    email: 'testuser@example.com',
    password: 'P@ssw0rd!',
  };

  let jwt: string | null = null;

  const waitForService = async (url: string, maxAttempts = 30) => {
    for (let i = 0; i < maxAttempts; i++) {
      try {
        const response = await fetch(url);
        if (response.ok) {
          return true;
        }
      } catch (e) {
        // Service not ready yet
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    return false;
  };

  beforeAll(async () => {
    // Wait for all services to be ready - especially important for gRPC connections
    console.log('Waiting for services to be ready...');
    await waitForService('http://auth:3000/health');
    await waitForService('http://reservations:3001/health');
    await waitForService('http://payments:3002/health');
    // Give gRPC connections time to establish
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log('All services ready, proceeding with tests');

    await fetch('http://auth:3000/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });

    const response = await fetch('http://auth:3000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    response.headers.forEach((value, key) => {
      if (key.toLowerCase() === 'set-cookie') {
        const match = value.match(/Authentication=([^;]+);/);
        if (match) {
          jwt = match[1];
        }
      }
    });
    expect(jwt).not.toBeNull();
  }, 120000);

  test('should create a reservation', async () => {
    const response = await fetch('http://reservations:3001/reservations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `Authentication=${jwt}`,
      },
      body: JSON.stringify({
        startDate: '2024-05-01',
        endDate: '2024-05-05',
        charge: {
          amount: 100,
          card: {
            token: 'tok_visa',
          },
        },
      }),
    });

    expect(response.ok).toBeTruthy();
    const reservation = await response.json();
    console.log('Created Reservation:', reservation);
    expect(reservation).toHaveProperty('_id');
  });

  test('should get all reservations', async () => {
    const response = await fetch('http://reservations:3001/reservations', {
      method: 'GET',
      headers: {
        Cookie: `Authentication=${jwt}`,
      },
    });
    expect(response.ok).toBeTruthy();
    const reservations = await response.json();
    expect(Array.isArray(reservations)).toBeTruthy();
  });

  test('should get reservation by id', async () => {
    const createResponse = await fetch(
      'http://reservations:3001/reservations',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: `Authentication=${jwt}`,
        },
        body: JSON.stringify({
          startDate: '2024-06-01',
          endDate: '2024-06-05',
          charge: {
            amount: 100,
            card: {
              token: 'tok_visa',
            },
          },
        }),
      },
    );

    if (!createResponse.ok) {
      expect(createResponse.ok).toBeTruthy();
      return;
    }

    const reservation = await createResponse.json();
    const reservationId = reservation.id || reservation._id;

    if (!reservationId) {
      expect(reservationId).toBeTruthy();
      return;
    }

    const response = await fetch(
      `http://reservations:3001/reservations/${reservationId}`,
      {
        method: 'GET',
        headers: {
          Cookie: `Authentication=${jwt}`,
        },
      },
    );

    expect(response.ok).toBeTruthy();
    const fetched = await response.json();
    expect(fetched.id || fetched._id).toBe(reservationId);
  }, 30000);
});
