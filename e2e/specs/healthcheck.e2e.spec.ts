/// <reference types="jest" />
import { ping } from 'tcp-ping';

describe('Health Check', () => {
  test('Reservations service should be healthy', async () => {
    const response = await fetch('http://reservations:3001/health');
    expect(response.ok).toBeTruthy();
  });
  test('Payments service should be healthy', async () => {
    const response = await fetch('http://payments:3002/health');
    expect(response.ok).toBeTruthy();
  });
  test('Auth service should be healthy', async () => {
    const response = await fetch('http://auth:3000/health');
    expect(response.ok).toBeTruthy();
  });
  test('Notifications service should be healthy', async () => {
    const response = await fetch('http://notifications:3003/health');
    expect(response.ok).toBeTruthy();
  });

  test('Payments service should be healthy by TCP', (done) => {
    ping({ address: 'payments', port: 3002, timeout: 1000 }, (err, res) => {
      expect(err).toBeFalsy();
      expect(res).toBeDefined();
      done();
    });
  });

  test('Auth service should be healthy by TCP', (done) => {
    ping({ address: 'auth', port: 3000, timeout: 1000 }, (err, res) => {
      expect(err).toBeFalsy();
      expect(res).toBeDefined();
      done();
    });
  });

  test('Notifications service should be healthy by TCP', (done) => {
    ping(
      { address: 'notifications', port: 3003, timeout: 1000 },
      (err, res) => {
        expect(err).toBeFalsy();
        expect(res).toBeDefined();
        done();
      },
    );
  });
});
