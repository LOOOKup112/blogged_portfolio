const { errorMessage } = require("../utils/messageHandler")

const {requiredErrorMsg}= errorMessage
function checkPaginationParamsNGetConditions(req,_,next){
  const {page,size,skipPagination,...rest}=req.query
  req.query.GETConditions=rest
  if(skipPagination) return next()
  if(!(page && size)) return next(requiredErrorMsg().pageAndSize)
  next()

}

function handleParamsGetCondition(req,_,next){
  const {id} = req.params
  req.params._id=id
  req.query.skipPagination=true
  next()
}
module.exports ={
  checkPaginationParamsNGetConditions,
  handleParamsGetCondition
}