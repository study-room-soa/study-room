const jwt = require('jsonwebtoken')

const fail = (res, error) => res.set('WWW-Authenticate', 'Bearer').status(401).json({ error })

module.exports = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ')
  if (scheme.toLowerCase() !== 'bearer' || !token) return fail(res, 'missing_token')

  try {
    const { sub, name, iat, exp } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
    if (!sub || !name || !iat || !exp) return fail(res, 'invalid_token')
    req.userId = Number(sub)
    next()
  } catch (err) {
    fail(res, err.name === 'TokenExpiredError' ? 'token_expired' : 'invalid_token')
  }
}
