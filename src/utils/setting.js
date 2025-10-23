import api from "./api";

export async function getAllSettings(page, pageSize) {
    const token = localStorage.getItem("token");
  return api.get(`/setting?page=${page}&size=${pageSize}`, {
    headers:  {
        "Content-Type": "multipart/form-data",
        "Authorization": `Bearer ${token}`
      }
  });
}

export async function getAllPublicSettings() {
  return api.get(`/setting?skipPagination=true`);
}

export async function getSettingById(id) {
    const token = localStorage.getItem("token");
  return api.get(`/setting/${id}`, {
    headers:  {
        "Authorization": `Bearer ${token}`
      }
  });
}

export const createSetting = async (data) => {
  const token = localStorage.getItem("token");
  const res = await api.post(
    "http://localhost:4001/api/setting",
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

export const updateSetting = async (data, id) => {
  const token = localStorage.getItem("token");
  const res = await api.put(
    `http://localhost:4001/api/setting/${id}`,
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

export const deleteSetting = async (id) => {
  const token = localStorage.getItem("token");
  const res = await api.delete(
    `http://localhost:4001/api/setting/${id}`,
    {
      headers: {
        "Content-Type": "multipart/form-data",
        "Authorization": `Bearer ${token}`
      }
    }
  );
  return res.data;
};


export const createSubSetting = async (data) => {
  const token = localStorage.getItem("token");
  const res = await api.post(
    "http://localhost:4001/api/setting/subsetting",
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


export const updateSubSetting = async (data, id) => {
  const token = localStorage.getItem("token");
  const res = await api.put(
    `http://localhost:4001/api/setting/subsetting/${id}`,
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

export const deleteSubSetting = async (id) => {
  const token = localStorage.getItem("token");
  const res = await api.delete(
    `http://localhost:4001/api/setting/subsetting/${id}`,
    {
      headers: {
        "Content-Type": "multipart/form-data",
        "Authorization": `Bearer ${token}`
      }
    }
  );
  return res.data;
};