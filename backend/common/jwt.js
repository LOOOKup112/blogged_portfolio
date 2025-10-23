const jwt = require("jsonwebtoken")
const JWT_ACCESS_SECRET = 'secret'

const tokenType = {
	ACCESS: 'access'
}

class JWT {
 static generateToken(data, tokentype, expiryTime) {
  if (tokentype === tokenType.ACCESS) {
    return jwt.sign(
      {
        _id: data._id,
        email: data.email,
        role: data.role,
        username: data.username || data.name,
      },
      JWT_ACCESS_SECRET,
      { expiresIn: expiryTime }
    )
  }
	}

	static verifyToken(verifiableToken) {
		let decodedToken, error
		jwt.verify(verifiableToken, JWT_ACCESS_SECRET, function (err, done) {
			if (err) {
				error = err
			} else {
				decodedToken = done
			}
		})
		return { decodedToken, error }
	}

}

module.exports = {
  JWT,
	tokenType
}