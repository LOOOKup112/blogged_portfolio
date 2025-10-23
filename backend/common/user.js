const UserModel = require('./../models/users')
const bcrypt = require('bcrypt');
const { JWT, tokenType } = require('./jwt');

class User {
  constructor () {
    this.saltRounds = 10
  }

  hashPassword = async (password) => {
    return await bcrypt.hash(password, this.saltRounds);
  }

  comparePassword = async (password ,passwordEntered) =>{
    return await bcrypt.compare(password, passwordEntered)
  }

  mapUser = async (data, model) => {
    if(data.firstName) model.firstName = data.firstName
    if(data.lastName) model.lastName = data.lastName
    if(data.username) model.username = data.username
    if(data.email) model.email = data.email
    if(data.password) model.password = await this.hashPassword(data.password)
    return model
  }

  register = async (req, res, next) => {
    try {
      let { body: data } = req
      try {
        const userModel = new UserModel()
        const mappedUser = await this.mapUser(data, userModel)
        await mappedUser.save()
        return res.json('User created successfully')
      } catch (error) {
        return next(error)
      }
    } catch (error) {
      next(error)
    }
  }

  login = async (req,res,next) => {
    try {
      const { body: data } = req
      try {
        const user = await UserModel.findOne({
                  $or: [
                    { username: data.username },
                    { email: data.username }
                ]
            })
        if(!user) return next(`Username doesn't match`)
        bcrypt.compare(data.password, user.password, function(err, result) {
          // result == true
          if(err) {
            return next('error in comparing password')
          }
          if(result === false){
            return next(`password doesn't match`)
          }
          // Verify JWT
          const token = JWT.generateToken(user, tokenType.ACCESS, '1d')
          res.send({
          message: "Login Successful",
          response: {
            role: user.role,
            username: user.username,
            email: user.email,
            token: token,
          }
            });
          })
      } catch (error) {
        return next(error)
      }
    } catch (error) {
       return next(error)
    }
  }
}

const userController = new User()
module.exports = userController