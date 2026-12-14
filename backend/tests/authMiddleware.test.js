const { expect } = require('chai');
const sinon = require('sinon');
const authenticate = require('../middleware/auth');
const { generateToken } = require('../utils/jwt');

function createMockRes() {
    const res = {};
    res.status = sinon.stub().returns(res);
    res.json = sinon.stub().returns(res);
    return res;
}

describe('auth middleware', () => {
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

    it('returns 401 when Authorization header is missing', () => {
        const req = { headers: {} };
        const res = createMockRes();
        const next = sinon.spy();

        authenticate(req, res, next);

        expect(res.status.calledOnceWithExactly(401)).to.be.true;
        expect(next.called).to.be.false;
    });

    it('returns 401 when token is invalid', () => {
        const req = { headers: { authorization: 'Bearer invalid.token.here' } };
        const res = createMockRes();
        const next = sinon.spy();

        authenticate(req, res, next);

        expect(res.status.calledOnceWithExactly(401)).to.be.true;
        expect(next.called).to.be.false;
    });

    it('sets req.user and calls next when token is valid', () => {
        const token = generateToken({ id: 42, email: 'user@example.com' });
        const req = { headers: { authorization: `Bearer ${token}` } };
        const res = createMockRes();
        const next = sinon.spy();

        authenticate(req, res, next);

        expect(next.calledOnce).to.be.true;
        expect(req.user).to.deep.equal({ id: 42, email: 'user@example.com' });
    });
});
