const errorMessage ={
  requiredErrorMsg:function (message){
    return {
      pageAndSize:`Page number and Page size ${message || `are required`}`,
      id:`Insufficient information, Please specify ${message} id`
    }
  },
  insufficientInformation:function(message){
    return message || 'Insufficient information'
  },
  notFound:function(message){
    return message || 'Not found'
  },
  permissionDenied:function(message){
    return message || 'Permission denied'
  },
  inactiveStatus:function(message){
    return message || 'Inactive'
  },
}


const successMessage ={
    fetchSuccess:function(entity){
      return `${entity} fetched successfully`
    },
    postSuccess:function(entity){
      return `${entity} created successfully`
    },
    putSuccess:function(entity){
      return `${entity} updated successfully`
    },
    deleteSuccess:function(entity){
      return `${entity} deleted successfully`
    },
}
module.exports = {
  errorMessage,
  successMessage
}
