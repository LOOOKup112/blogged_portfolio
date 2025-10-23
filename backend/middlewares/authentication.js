const { JWT } = require("../common/jwt")
const userModel = require("../models/users")
const mongoose = require("mongoose");


class Token {
	constructor(req) {
		this.token = req.headers['authorization'] || req.headers['authentication']
		this.kafkaToken = req.headers['X-Internal-Kafka-Token"']
	}
	getAccessToken() {
		return this.token?.split(' ')[1]
	}
}


class Authentication {
  static verifyToken(req, _, next) {
    try {
      let token = new Token(req)
      let accessToken = token.getAccessToken()
      if (!accessToken) {
        return next('Token not provided')
      }
      const { decodedToken, error } = JWT.verifyToken(accessToken)
      if (error) return next(error)
      req.decodedToken = decodedToken
      return next()
    } catch (error) {
      return next(error)
    }
  }

  static async authenticateUser(req, res, next) {
    try {
      if (req.decodedToken) {
        try {
          const user = await userModel.findOne({ _id: new mongoose.Types.ObjectId(req.decodedToken._id) })
          if (!user) {
            return next({ msg: 'User not found', status: 400 })
          }
          req.user = user.toObject()
          return next()
        } catch (error) {
          return next(error)
        }
      } else return next('Something went wrong in authenticateUser middleware')
    } catch (error) {
      return next(error)
    }
  }
}


module.exports = {
Authentication,
Token
}