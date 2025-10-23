import api from "./api";

export async function getPosts(page, pageSize) {
  return api.get(`/posts?page=${page}&size=${pageSize}`);
}

export async function getPostById(id) {
  return api.get(`/posts/${id}`);
}

export const createPost = async (data) => {
  const token = localStorage.getItem("token");
  const res = await api.post(
    "http://localhost:4001/api/posts",
    data,
    {
      headers: {
        "Content-Type": "multipart/form-data",
        "Authorization": `Bearer ${token}`
      }
    }
  );
  return res.data;
};

export const updatePost = async (id, data) => {
  const token = localStorage.getItem("token");
  const res = await api.put(
    `http://localhost:4001/api/posts/${id}`,
    data,
    {
      headers: {
        "Content-Type": "multipart/form-data",
        "Authorization": `Bearer ${token}`
      }
    }
  );
  return res.data;
};

