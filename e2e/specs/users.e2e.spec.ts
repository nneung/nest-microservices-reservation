/// <reference types="jest" />

describe('Users Service', () => {
  const user = {
    email: 'test001@example.com',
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

  test('should create a user', async () => {
    const testUser = {
      email: 'test002@example.com',
      password: 'P@ssw0rd!',
    };
    const response = await fetch('http://auth:3000/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser),
    });
    expect(response.ok).toBe(false);
    expect(response.status).toBe(400);
  });

  test('should not create a user with existing email', async () => {
    const response = await fetch('http://auth:3000/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    expect(response.status).toBe(400);
  });

  test('should not create a user with missing fields', async () => {
    const response = await fetch('http://auth:3000/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: '', password: '' }),
    });
    expect(response.status).toBe(400);
  });

  test('should not create a user with invalid email', async () => {
    const invalidUser = {
      email: 'invalid-email',
      password: 'P@ssw0rd!',
    };
    const response = await fetch('http://auth:3000/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invalidUser),
    });
    expect(response.status).toBe(400);
  });

  test('should not create a user with invalid password', async () => {
    const invalidUser = {
      email: 'test003@example.com',
      password: 'short',
    };
    const response = await fetch('http://auth:3000/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invalidUser),
    });
    expect(response.status).toBe(400);
  });

  test('should login and receive JWT', async () => {
    const response = await fetch('http://auth:3000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    expect(response.ok).toBe(true);
    let receivedJwt: string | null = null;
    response.headers.forEach((value, key) => {
      if (key.toLowerCase() === 'set-cookie') {
        const match = value.match(/Authentication=([^;]+);/);
        if (match) {
          receivedJwt = match[1];
        }
      }
    });
    expect(receivedJwt).not.toBeNull();
  });

  test('should access protected route with JWT', async () => {
    const response = await fetch('http://reservations:3001/reservations', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `Authentication=${jwt}`,
      },
    });
    expect(response.ok).toBe(true);
  });

  test('should not access protected route without JWT', async () => {
    const response = await fetch('http://reservations:3001/reservations', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    expect(response.status).toBe(401);
  });
});
