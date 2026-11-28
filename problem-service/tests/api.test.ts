import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const { ID_A, ID_B, MISSING_ID } = vi.hoisted(() => ({
    ID_A: '507f1f77bcf86cd799439011',
    ID_B: '507f1f77bcf86cd799439012',
    MISSING_ID: '507f1f77bcf86cd799439099'
}));

// Keep test output clean; logging is not under test here.
vi.mock('../src/config/logger.config', () => ({
    default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() }
}));

// In-memory stand-in for the repository so tests never touch a real database.
vi.mock('../src/repositories/problem.repository', () => {
    const store: any[] = [];
    let counter = 0;
    const nextId = () => `507f1f77bcf86cd7994${String(++counter).padStart(6, '0')}`;

    class ProblemRepository {
        async createProblem(problem: any) {
            if (store.some((item) => item.title === problem.title)) {
                const error: any = new Error('Problem with this title already exists');
                error.statusCode = 409;
                throw error;
            }
            const doc = {
                _id: nextId(),
                ...problem,
                createdAt: new Date(),
                updatedAt: new Date()
            };
            store.push(doc);
            return doc;
        }
        async getProblemById(id: string) {
            return store.find((item) => item._id === id) || null;
        }
        async getAllProblems() {
            return { problems: [...store], count: store.length };
        }
        async updateProblem(id: string, data: any) {
            const doc = store.find((item) => item._id === id);
            if (doc) Object.assign(doc, data);
            return doc || null;
        }
        async deleteProblem(id: string) {
            const index = store.findIndex((item) => item._id === id);
            if (index < 0) return false;
            store.splice(index, 1);
            return true;
        }
        async findDifficulty(difficulty: string) {
            return store.filter((item) => item.difficulty === difficulty);
        }
        async searchProblems(query: string) {
            const needle = query.toLowerCase();
            return store.filter((item) =>
                `${item.title} ${item.description}`.toLowerCase().includes(needle)
            );
        }
    }

    return { ProblemRepository, __store: store };
});

import app from '../src/app';

let store: any[];

beforeEach(async () => {
    const repoModule = await import('../src/repositories/problem.repository');
    store = (repoModule as any).__store;
    store.length = 0;
    store.push(
        {
            _id: ID_A,
            title: 'Two Sum',
            description: '**Easy** problem',
            difficulty: 'easy',
            editorial: '',
            testCases: [{ input: '[2,7,11,15]', output: '[0,1]' }],
            createdAt: new Date('2026-01-01'),
            updatedAt: new Date('2026-01-01')
        },
        {
            _id: ID_B,
            title: 'Trapping Rain Water',
            description: 'Hard problem',
            difficulty: 'hard',
            editorial: '',
            testCases: [],
            createdAt: new Date('2026-01-02'),
            updatedAt: new Date('2026-01-02')
        }
    );
});

describe('ping API', () => {
    it('GET /api/v1/ping/health returns OK', async () => {
        const res = await request(app).get('/api/v1/ping/health');
        expect(res.status).toBe(200);
        expect(res.text).toBe('OK');
    });

    it('GET /api/v1/ping with a valid message returns Pong and a correlation id', async () => {
        const res = await request(app).get('/api/v1/ping/').send({ message: 'hello' });
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ message: 'Pong!' });
        expect(res.headers['x-correlation-id']).toBeTruthy();
    });

    it('GET /api/v1/ping with an invalid body returns 400', async () => {
        const res = await request(app).get('/api/v1/ping/').send({});
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });
});

describe('problem read APIs', () => {
    it('GET /api/v1/problem/health returns OK', async () => {
        const res = await request(app).get('/api/v1/problem/health');
        expect(res.status).toBe(200);
        expect(res.text).toBe('OK');
    });

    it('GET /api/v1/problem returns all problems with a count', async () => {
        const res = await request(app).get('/api/v1/problem/');
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.count).toBe(2);
        expect(res.body.data.problems).toHaveLength(2);
    });

    it('GET /api/v1/problem/:id returns the requested problem', async () => {
        const res = await request(app).get(`/api/v1/problem/${ID_A}`);
        expect(res.status).toBe(200);
        expect(res.body.data.title).toBe('Two Sum');
    });

    it('GET /api/v1/problem/:id returns 404 for a missing problem', async () => {
        const res = await request(app).get(`/api/v1/problem/${MISSING_ID}`);
        expect(res.status).toBe(404);
        expect(res.body.success).toBe(false);
    });

    it('GET /api/v1/problem/:id returns 400 for a malformed id', async () => {
        const res = await request(app).get('/api/v1/problem/not-a-valid-id');
        expect(res.status).toBe(400);
    });

    it('GET /api/v1/problem/difficulty filters by the query param', async () => {
        const res = await request(app).get('/api/v1/problem/difficulty?difficulty=easy');
        expect(res.status).toBe(200);
        expect(res.body.data).toHaveLength(1);
        expect(res.body.data[0].title).toBe('Two Sum');
    });

    it('GET /api/v1/problem/difficulty rejects an invalid difficulty', async () => {
        const res = await request(app).get('/api/v1/problem/difficulty?difficulty=impossible');
        expect(res.status).toBe(400);
    });

    it('GET /api/v1/problem/search searches titles and descriptions', async () => {
        const res = await request(app).get('/api/v1/problem/search?q=rain');
        expect(res.status).toBe(200);
        expect(res.body.data).toHaveLength(1);
        expect(res.body.data[0].title).toBe('Trapping Rain Water');
    });

    it('GET /api/v1/problem/search rejects a missing query', async () => {
        const res = await request(app).get('/api/v1/problem/search');
        expect(res.status).toBe(400);
    });
});

describe('problem write APIs', () => {
    it('POST /api/v1/problem creates a problem and sanitizes markdown', async () => {
        const res = await request(app).post('/api/v1/problem/').send({
            title: 'Valid Problem',
            description: '<script>alert(1)</script> **Safe** description',
            difficulty: 'medium',
            testCases: [{ input: '1', output: '1' }]
        });
        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data.title).toBe('Valid Problem');
        expect(res.body.data.description).not.toContain('<script');
        expect(res.body.data.description).not.toContain('alert(1)');
        expect(res.body.data.testCases).toHaveLength(1);
        expect(store).toHaveLength(3);
    });

    it('POST /api/v1/problem rejects an invalid body', async () => {
        const res = await request(app).post('/api/v1/problem/').send({ title: '' });
        expect(res.status).toBe(400);
        expect(store).toHaveLength(2);
    });

    it('POST /api/v1/problem returns 409 for a duplicate title', async () => {
        const res = await request(app).post('/api/v1/problem/').send({
            title: 'Two Sum',
            description: 'duplicate',
            difficulty: 'easy'
        });
        expect(res.status).toBe(409);
    });

    it('PUT /api/v1/problem/:id updates a problem and sanitizes markdown', async () => {
        const res = await request(app).put(`/api/v1/problem/${ID_A}`).send({
            title: 'Two Sum Updated',
            description: '<img src="x" onerror="alert(1)">clean'
        });
        expect(res.status).toBe(200);
        expect(res.body.data.title).toBe('Two Sum Updated');
        expect(res.body.data.description).not.toContain('onerror');
    });

    it('PUT /api/v1/problem/:id rejects an invalid body', async () => {
        const res = await request(app).put(`/api/v1/problem/${ID_A}`).send({ difficulty: 'extreme' });
        expect(res.status).toBe(400);
    });

    it('PUT /api/v1/problem/:id returns 404 for a missing problem', async () => {
        const res = await request(app).put(`/api/v1/problem/${MISSING_ID}`).send({ title: 'New title' });
        expect(res.status).toBe(404);
    });

    it('PUT /api/v1/problem/:id returns 400 for a malformed id', async () => {
        const res = await request(app).put('/api/v1/problem/bad-id').send({ title: 'New title' });
        expect(res.status).toBe(400);
    });

    it('DELETE /api/v1/problem/:id deletes a problem', async () => {
        const res = await request(app).delete(`/api/v1/problem/${ID_B}`);
        expect(res.status).toBe(200);
        expect(res.body.data).toBe(true);
        expect(store).toHaveLength(1);

        const followUp = await request(app).get(`/api/v1/problem/${ID_B}`);
        expect(followUp.status).toBe(404);
    });

    it('DELETE /api/v1/problem/:id returns 404 for a missing problem', async () => {
        const res = await request(app).delete(`/api/v1/problem/${MISSING_ID}`);
        expect(res.status).toBe(404);
    });
});

describe('routing and error handling', () => {
    it('returns a JSON 404 for unknown routes', async () => {
        const res = await request(app).get('/api/v1/does-not-exist');
        expect(res.status).toBe(404);
        expect(res.body).toEqual({ success: false, message: 'Route not found' });
    });

    it('the v2 router is mounted and empty', async () => {
        const res = await request(app).get('/api/v2/ping/health');
        expect(res.status).toBe(404);
        expect(res.body.success).toBe(false);
    });
});
