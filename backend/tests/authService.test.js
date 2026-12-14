const { expect } = require('chai');
const sinon = require('sinon');
const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const authService = require('../services/authService');

describe('authService (Service Layer)', () => {
    const originalSecret = process.env.JWT_SECRET;

    beforeEach(() => {
        process.env.JWT_SECRET = 'test-secret';
    });

    afterEach(() => {
        sinon.restore();
        if (originalSecret === undefined) {
            delete process.env.JWT_SECRET;
        } else {
            process.env.JWT_SECRET = originalSecret;
        }
    });

    describe('register', () => {
        it('creates a user and returns user + token', async () => {
            const createdUser = { id: 1, name: 'Alice', email: 'alice@example.com' };
            sinon.stub(userModel, 'findByEmail').resolves(null);
            sinon.stub(bcrypt, 'hash').resolves('hashed_pw');
            const createStub = sinon.stub(userModel, 'create').resolves(createdUser);

            const result = await authService.register({
                name: '  Alice  ',
                email: ' Alice@Example.COM ',
                password: 'password123',
            });

            expect(createStub.calledOnceWithExactly({
                name: 'Alice',
                email: 'alice@example.com',
                password: 'hashed_pw',
            })).to.be.true;
            expect(result.user).to.deep.equal(createdUser);
            expect(result.token).to.be.a('string');
        });

        it('throws 409 when email is already registered', async () => {
            sinon.stub(userModel, 'findByEmail').resolves({ id: 1, email: 'alice@example.com' });

            try {
                await authService.register({
                    name: 'Alice',
                    email: 'alice@example.com',
                    password: 'password123',
                });
                expect.fail('Expected register to throw');
            } catch (err) {
                expect(err.statusCode).to.equal(409);
                expect(err.message).to.equal('Email is already registered');
            }
        });
    });

    describe('login', () => {
        it('returns user without password and token on valid credentials', async () => {
            sinon.stub(userModel, 'findByEmail').resolves({
                id: 1,
                name: 'Alice',
                email: 'alice@example.com',
                password: 'hashed_pw',
            });
            sinon.stub(bcrypt, 'compare').resolves(true);

            const result = await authService.login({
                email: 'alice@example.com',
                password: 'password123',
            });

            expect(result.user).to.deep.equal({ id: 1, name: 'Alice', email: 'alice@example.com' });
            expect(result.user).to.not.have.property('password');
            expect(result.token).to.be.a('string');
        });

        it('throws 401 when user does not exist', async () => {
            sinon.stub(userModel, 'findByEmail').resolves(null);

            try {
                await authService.login({ email: 'none@example.com', password: 'password123' });
                expect.fail('Expected login to throw');
            } catch (err) {
                expect(err.statusCode).to.equal(401);
                expect(err.message).to.equal('Invalid email or password');
            }
        });

        it('throws 401 when password is incorrect', async () => {
            sinon.stub(userModel, 'findByEmail').resolves({
                id: 1,
                email: 'alice@example.com',
                password: 'hashed_pw',
            });
            sinon.stub(bcrypt, 'compare').resolves(false);

            try {
                await authService.login({ email: 'alice@example.com', password: 'wrong' });
                expect.fail('Expected login to throw');
            } catch (err) {
                expect(err.statusCode).to.equal(401);
                expect(err.message).to.equal('Invalid email or password');
            }
        });
    });

    describe('getProfile', () => {
        it('returns user profile when found', async () => {
            const user = { id: 1, name: 'Alice', email: 'alice@example.com' };
            sinon.stub(userModel, 'findById').resolves(user);

            const result = await authService.getProfile(1);
            expect(result).to.deep.equal(user);
        });

        it('throws 404 when user is not found', async () => {
            sinon.stub(userModel, 'findById').resolves(null);

            try {
                await authService.getProfile(999);
                expect.fail('Expected getProfile to throw');
            } catch (err) {
                expect(err.statusCode).to.equal(404);
                expect(err.message).to.equal('User not found');
            }
        });
    });
});
