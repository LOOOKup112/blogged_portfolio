import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./blogProfile.css";
import { useGetPost, useGetPostById } from "../../../hooks/usePost";
import { completeFileLink } from "../../../utils/file";
import Blog from "../Blog";

const BlogProfile = () => {
  const { id } = useParams();
  const { post, loading, error } = useGetPostById(id);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (loading) return <div className="loading">Loading post...</div>;
  if (error) return <div className="error">Error loading post.</div>;
  if (!post) return <div className="not-found">Post not found.</div>;

  // Format date and time
  const formattedDateTime = new Date(post.createdAt).toLocaleString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="profile-container">
      <section className="blog-profile section" id="blog-profile">
        {mounted && (
          <>
            <div className="profile__banner">
              <img
                src={completeFileLink(post.thumbnail)}
                alt={post.title}
                className="banner__img"
              />
              <div className="banner__overlay"></div>
            </div>

            <div className="profile__content">
              {/* Title */}
              <h1 className="profile__title">{post.title}</h1>

              {/* Description */}
              <div className="profile__description">
                <p>{post.body}</p>
              </div>

              {/* Date and Time */}
              <div className="profile__meta">
                <span className="meta__datetime">
                  Posted on {formattedDateTime}
                </span>
                {post.category && (
                  <span className="meta__category">{post.category}</span>
                )}
              </div>
            </div>
          </>
        )}
      </section>
      <section className="other-post">
        <h1>This might interest you</h1>
        <Blog excludedPostId={id}/>
      </section>
    </div>
  );
};

export default BlogProfile;
