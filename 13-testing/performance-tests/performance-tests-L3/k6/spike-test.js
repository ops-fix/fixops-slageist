import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 20 },
    { duration: '30s', target: 20 },
    { duration: '10s', target: 400 },
    { duration: '2m', target: 400 },
    { duration: '1m', target: 20 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(99)<1000'],
  },
};

export default function spikeScenario() {
  const response = http.get(`${__ENV.BASE_URL}/health`);
  check(response, {
    'spike healthcheck 200': (r) => r.status === 200,
  });
  sleep(1);
}
