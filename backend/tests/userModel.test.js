const { expect } = require('chai');
const sinon = require('sinon');
const pool = require('../config/db');
const userModel = require('../models/userModel');

describe('userModel (Data Access Layer)', () => {
    afterEach(() => {
        sinon.restore();
    });

    describe('findByEmail', () => {
        it('returns user when found', async () => {
            const fakeUser = { id: 1, name: 'Test', email: 'test@example.com', password: 'hash' };
            sinon.stub(pool, 'query').resolves([[fakeUser]]);

            const result = await userModel.findByEmail('test@example.com');
            expect(result).to.deep.equal(fakeUser);
        });

        it('returns null when user is not found', async () => {
            sinon.stub(pool, 'query').resolves([[]]);

            const result = await userModel.findByEmail('missing@example.com');
            expect(result).to.be.null;
        });
    });

    describe('findById', () => {
        it('returns user without password when found', async () => {
            const fakeUser = { id: 1, name: 'Test', email: 'test@example.com' };
            sinon.stub(pool, 'query').resolves([[fakeUser]]);

            const result = await userModel.findById(1);
            expect(result).to.deep.equal(fakeUser);
        });

        it('returns null when user is not found', async () => {
            sinon.stub(pool, 'query').resolves([[]]);

            const result = await userModel.findById(999);
            expect(result).to.be.null;
        });
    });

    describe('create', () => {
        it('inserts a user and returns the created record', async () => {
            const createdUser = { id: 5, name: 'Alice', email: 'alice@example.com' };
            const queryStub = sinon.stub(pool, 'query');
            queryStub.onFirstCall().resolves([{ insertId: 5 }]);
            queryStub.onSecondCall().resolves([[createdUser]]);

            const result = await userModel.create({
                name: 'Alice',
                email: 'alice@example.com',
                password: 'hashed_password',
            });

            expect(queryStub.firstCall.args[1]).to.deep.equal([
                'Alice',
                'alice@example.com',
                'hashed_password',
            ]);
            expect(result).to.deep.equal(createdUser);
        });
    });
});
