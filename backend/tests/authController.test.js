const { expect } = require('chai');
const sinon = require('sinon');
const authService = require('../services/authService');
const authController = require('../controllers/authController');

function createMockRes() {
    const res = {};
    res.status = sinon.stub().returns(res);
    res.json = sinon.stub().returns(res);
    return res;
}

describe('authController (Controller Layer)', () => {
    afterEach(() => {
        sinon.restore();
    });

    describe('register', () => {
        it('returns 400 when required fields are missing', async () => {
            const req = { body: { email: 'alice@example.com' } };
            const res = createMockRes();

            await authController.register(req, res);

            expect(res.status.calledOnceWithExactly(400)).to.be.true;
            expect(res.json.firstCall.args[0].success).to.be.false;
        });

        it('returns 400 for an invalid email address', async () => {
            const req = { body: { name: 'Alice', email: 'invalid-email', password: 'password123' } };
            const res = createMockRes();

            await authController.register(req, res);

            expect(res.status.calledOnceWithExactly(400)).to.be.true;
            expect(res.json.firstCall.args[0].message).to.equal('Please provide a valid email address');
        });

        it('returns 400 when password is shorter than 6 characters', async () => {
            const req = { body: { name: 'Alice', email: 'alice@example.com', password: '123' } };
            const res = createMockRes();

            await authController.register(req, res);

            expect(res.status.calledOnceWithExactly(400)).to.be.true;
            expect(res.json.firstCall.args[0].message).to.equal('Password must be at least 6 characters long');
        });

        it('returns 201 with user and token on valid registration', async () => {
            const req = { body: { name: 'Alice', email: 'alice@example.com', password: 'password123' } };
            const res = createMockRes();
            const serviceResult = { user: { id: 1, name: 'Alice' }, token: 'jwt-token' };
            sinon.stub(authService, 'register').resolves(serviceResult);

            await authController.register(req, res);

            expect(res.status.calledOnceWithExactly(201)).to.be.true;
            expect(res.json.firstCall.args[0]).to.deep.equal({
                success: true,
                message: 'User registered successfully',
                data: serviceResult,
            });
        });
    });

    describe('login', () => {
        it('returns 400 when email or password is missing', async () => {
            const req = { body: { email: 'alice@example.com' } };
            const res = createMockRes();

            await authController.login(req, res);

            expect(res.status.calledOnceWithExactly(400)).to.be.true;
        });

        it('returns 200 with user and token on valid login', async () => {
            const req = { body: { email: 'alice@example.com', password: 'password123' } };
            const res = createMockRes();
            const serviceResult = { user: { id: 1, email: 'alice@example.com' }, token: 'jwt-token' };
            sinon.stub(authService, 'login').resolves(serviceResult);

            await authController.login(req, res);

            expect(res.status.calledOnceWithExactly(200)).to.be.true;
            expect(res.json.firstCall.args[0]).to.deep.equal({
                success: true,
                message: 'Login successful',
                data: serviceResult,
            });
        });

        it('returns service error status on failure', async () => {
            const req = { body: { email: 'alice@example.com', password: 'wrong' } };
            const res = createMockRes();
            const err = new Error('Invalid email or password');
            err.statusCode = 401;
            sinon.stub(authService, 'login').rejects(err);

            await authController.login(req, res);

            expect(res.status.calledOnceWithExactly(401)).to.be.true;
            expect(res.json.firstCall.args[0]).to.deep.equal({
                success: false,
                message: 'Invalid email or password',
            });
        });
    });

    describe('getMe', () => {
        it('returns 200 with current user profile', async () => {
            const req = { user: { id: 1 } };
            const res = createMockRes();
            const user = { id: 1, name: 'Alice', email: 'alice@example.com' };
            sinon.stub(authService, 'getProfile').resolves(user);

            await authController.getMe(req, res);

            expect(res.status.calledOnceWithExactly(200)).to.be.true;
            expect(res.json.firstCall.args[0]).to.deep.equal({
                success: true,
                data: { user },
            });
        });
    });

    describe('logout', () => {
        it('returns 200 with logout message', () => {
            const req = {};
            const res = createMockRes();

            authController.logout(req, res);

            expect(res.status.calledOnceWithExactly(200)).to.be.true;
            expect(res.json.firstCall.args[0]).to.deep.equal({
                success: true,
                message: 'Logged out successfully',
            });
        });
    });
});
