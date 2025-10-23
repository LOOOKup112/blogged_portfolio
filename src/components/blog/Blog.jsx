import React from "react";
import "./blog.css";
import { useGetPost } from "../../hooks/usePost";
import { completeFileLink } from "../../utils/file";
import { Link } from "react-router-dom";

const Blog = ({excludedPostId}) => {
  const {
    hasNext,
    hasPrevious,
    posts:postFetched,
    setPage,
    totalCount,
    setPosts,
    setTotalCount,
    fetchPosts,
    page,
  } = useGetPost();

  const posts = postFetched.filter(pf => pf._id !== excludedPostId)
  
  const handleNext = () => {
    if (hasNext) {
      setPage((prevPage) => prevPage + 1);
      fetchPosts();
    }
  };

  const handlePrevious = () => {
    if (hasPrevious) {
      setPage((prevPage) => prevPage - 1);
      fetchPosts();
    }
  };

  return (
    <section className="blog container section" id="blog">
      <h2 className="section__title">Latest Posts</h2>

      <div className="blog__container grid">
        {posts.map((post) => (
          <Link to={`/blog/${post._id}`} className="blog__card_a">
            <div key={post._id} className="blog__card">
              <div className="blog__thumb">
                <a href="#">
                  <span className="blog__category">{post.category}</span>
                </a>
                <a href="#">
                  <img
                    src={completeFileLink(post.thumbnail)}
                    alt={post.title}
                    className="blog__img"
                  />
                </a>
              </div>
              <div className="blog__details">
                <h3 className="blog__title">{post.title}</h3>
                <p className="blog__description">{post.body}</p> {/* Mapping post.body as description */}
                <div className="blog__meta">
                  <span className="blog__date">
                    {new Date(post.createdAt).toLocaleDateString("en-US", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="pagination">
        <button onClick={handlePrevious} disabled={!hasPrevious}>
          Previous
        </button>
        <span>Page {page} of {Math.ceil(totalCount / 10)}</span> {/* Assuming pageSize is 10 based on example */}
        <button onClick={handleNext} disabled={!hasNext}>
          Next
        </button>
      </div>
    </section>
  );
};

export default Blog;
