const request = require('supertest');
const { app, server } = require('../../server');

describe('Auth routes', function () {
    after(function (done) {
        server && server.close(done);
    });

    it('GET /health should return ok', async function () {
        await request(app)
            .get('/health')
            .expect(200)
            .expect(res => {
                if (!res.body || res.body.status !== 'ok') throw new Error('bad body');
            });
    });
});


