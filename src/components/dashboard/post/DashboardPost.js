// src/PostsList.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./DashboardPost.css";
import { createPost, getPosts, updatePost } from "../../../utils/post";
import { completeFileLink } from "../../../utils/file";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useGetPost } from "../../../hooks/usePost";
const API_BASE = "http://localhost:4001/api";

const PostSchema = Yup.object().shape({
  title: Yup.string().required("Title is required"),
  body: Yup.string().required("Body is required"),
  status: Yup.string().required("Status is required"),
  category: Yup.string().required("Category is required"),
  thumbnail: Yup.mixed().test(
    "fileRequired",
    "Thumbnail is required",
    function (value) {
      if (this.parent.isEdit) return true; // do not require during edit
      return value && value instanceof File;
    }
  ),
});

const defaultPost = {
  title: "",
  body: "",
  status: "active",
  category: "entertainment",
  thumbnail: null,
  isEdit: false,
};

const pageSize = 5;

const BlogPosts = () => {
  const { hasNext, hasPrevious,posts, setPage, totalCount, setPosts, setTotalCount, fetchPosts, page} =
   useGetPost()

  const [modalOpen, setModalOpen] = useState(false);
  const [initialValues, setInitialValues] = useState(defaultPost);
  const [editId, setEditId] = useState(null);
  const [thumbPreview, setThumbPreview] = useState(null);

  // Open modal for create/edit
  const openModal = (post = null) => {
    if (post) {
      setEditId(post._id);
      setInitialValues({
        ...post,
        thumbnail: "", // file input empty for edit
        isEdit: true,
      });
      setThumbPreview(completeFileLink(post.thumbnail));
    } else {
      setInitialValues(defaultPost);
      setEditId(null);
      setThumbPreview(null);
    }
    setModalOpen(true);
  };

  // Delete handler
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await axios.delete(`${API_BASE}/posts/${id}`);
      setPosts(posts => posts.filter(post => post._id !== id));
      setTotalCount(tc => tc - 1);
    } catch {
      alert("Failed to delete post");
    }
  };

  // Submit create/edit
  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    const data = new FormData();
    Object.entries(values).forEach(([k, v]) => {
      if (k !== "isEdit" && v) data.append(k, v);
    });
    try {
      if (editId) {
       await updatePost(editId, data);
        setModalOpen(false);
        fetchPosts();
      } else {
        await createPost(data)
        setPage(1);
        setModalOpen(false);
        fetchPosts();
      }
    } catch {
      alert("Operation failed. Please check required fields and image format.");
    }
    setSubmitting(false);
    resetForm();
    setThumbPreview(null);
  };

  // Pagination controls
  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="posts-page">
      <div className="posts-header">
        <h2>All Posts</h2>
        <button className="add-post-btn" onClick={() => openModal()}>
          + Add Post
        </button>
      </div>

      <div className="posts-list">
        {posts.length ? posts.map(post => (
          <div className="post-card" key={post._id}>
            <div className="post-thumb">
              <img
                src={completeFileLink(post.thumbnail)}
                alt="thumbnail"
              />
            </div>
            <div className="post-details">
              <h3>{post.title}</h3>
              <div className="post-meta">
                <span className="post-status">{post.status}</span>
                <span className="post-category">{post.category}</span>
              </div>
              <p className="post-body">{post.body.slice(0, 80)}...</p>
              <div className="post-actions">
                <button className="edit-btn" onClick={() => openModal(post)}>Edit</button>
                <button className="delete-btn" onClick={() => handleDelete(post._id)}>Delete</button>
              </div>
            </div>
          </div>
        )) : <div>No posts found.</div>}
      </div>

      {/* Pagination Controls */}
      <div className="pagination-controls">
        <button
          className="pagination-btn"
          disabled={!hasPrevious}
          onClick={() => setPage(page - 1)}
        >
          &lt; Previous
        </button>
        <span>Page {page} of {totalPages}</span>
        <button
          className="pagination-btn"
          disabled={!hasNext}
          onClick={() => setPage(page + 1)}
        >
          Next &gt;
        </button>
      </div>

      {modalOpen && (
        <div className="modal">
          <div className="modal-bg" onClick={() => setModalOpen(false)} />
          <div className="modal-content">
            <h2>{editId ? "Edit Post" : "Create a New Post"}</h2>
            <Formik
              initialValues={initialValues}
              validationSchema={PostSchema}
              enableReinitialize
              onSubmit={handleSubmit}
            >
              {({ setFieldValue, isSubmitting, values, errors, touched }) => (
                <Form>
                  <label>Title:
                    <Field name="title" type="text" />
                    <ErrorMessage name="title" component="div" className="error-message" />
                  </label>
                  <label>Status:
                    <Field as="select" name="status">
                      <option value="active">Active</option>
                      <option value="draft">Draft</option>
                    </Field>
                    <ErrorMessage name="status" component="div" className="error-message" />
                  </label>
                  <label>Category:
                    <Field name="category" type="text" />
                    <ErrorMessage name="category" component="div" className="error-message" />
                  </label>
                  <label>Body:
                    <Field as="textarea" name="body" rows={4} />
                    <ErrorMessage name="body" component="div" className="error-message" />
                  </label>
                  <label>Thumbnail:
                    <input
                      name="thumbnail"
                      type="file"
                      accept="image/*"
                      onChange={e => {
                        const file = e.target.files && e.target.files[0]; // Only one file
                        setFieldValue("thumbnail", file); // Pass the single file to Formik
                        setThumbPreview(file
                          ? URL.createObjectURL(file)
                          : (editId ? thumbPreview : null));
                      }}
                    />
                    <ErrorMessage name="thumbnail" component="div" className="error-message" />
                  </label>
                  {(thumbPreview) && (
                    <img className="img-preview" src={thumbPreview} alt="Preview" />
                  )}
                  <div className="modal-actions">
                    <button type="button" className="modal-close-btn" onClick={() => setModalOpen(false)}>Cancel</button>
                    <button type="submit" className="modal-add-btn" disabled={isSubmitting}>
                      {isSubmitting ? "Saving..." : (editId ? "Update" : "Create")}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogPosts;