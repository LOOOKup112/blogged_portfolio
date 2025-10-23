export const useStorage = () => {
  function getToken () {
    const token = localStorage.getItem('token')
    return token
  }

  return { getToken }
}
