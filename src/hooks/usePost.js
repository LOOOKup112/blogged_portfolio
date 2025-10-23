import { useEffect, useState } from "react";
import { getPostById, getPosts } from "../utils/post";
const pageSize = 10;

export function useGetPost() {
  const [page, setPage] = useState(1);
  const [posts, setPosts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false); 
  const [hasPrevious, setHasPrevious] = useState(false);
  
  const fetchPosts = async () => {
      try {
        const { data } = await getPosts(page, pageSize);
        const payload = data.payload;
        setPosts(payload.paginatedResults);
        setTotalCount(payload.totalCount);
        setHasNext(payload.hasNext);
        setHasPrevious(payload.hasPrevious);
      } catch {
        setPosts([]);
      }
  };

  useEffect(() => {
      fetchPosts();
  }, [page]);

  return { 
    posts,
    totalCount,
    hasNext,
    hasPrevious,
    setPage,
    setPosts,
    setTotalCount,
    fetchPosts,
    page
   }
}



export function useGetPostById(postId) {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPost = async (id) => {
    if (!id) {
      setLoading(false);
      setPost(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const { data } = await getPostById(id);
      const payload = data.payload;
      
      setPost(payload);
    } catch (err) {
      console.error("Error fetching post:", err);
      setError(err.message || "Failed to fetch post");
      setPost(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPost(postId);
  }, [postId]);

  // Refetch function for manual refresh
  const refetch = () => {
    fetchPost(postId);
  };

  return { 
    post,
    loading,
    error,
    refetch
  };
}