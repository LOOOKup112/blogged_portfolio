function generateResponse(message,payload){
  return {
    message,
    payload
  }
}

function finalAggregatedData(data){
  return data?.length? data[0]: data
}

module.exports={
  generateResponse,
  finalAggregatedData
}