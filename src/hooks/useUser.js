export const useUser= () => {
  const token = localStorage.getItem("token");
  return {token, isLoggedIn: !!token}
}