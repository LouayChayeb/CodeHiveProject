"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Breadcrumb from "@/components/Common/Breadcrumb";

const BlogPostPage = () => {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [responseText, setResponseText] = useState("");
  const [responses, setResponses] = useState([]);
  const [author, setAuthor] = useState("");
  const [authorID, setAuthorID] = useState("");

  // Fetch blog and responses data
  useEffect(() => {
    if (!id) return;

    const fetchBlogData = async () => {
      try {
        const blogRes = await fetch(`${process.env.NEXT_PUBLIC_GET_BLOG_API}/${id}`);
        if (!blogRes.ok) throw new Error("Failed to fetch blog post");
        const blogData = await blogRes.json();
        setBlog(blogData.blog || null);

        const responseRes = await fetch(`${process.env.NEXT_PUBLIC_GET_RESPONSE_API}/${id}`);
        if (!responseRes.ok) throw new Error("Failed to fetch responses");
        const responseData = await responseRes.json();
        setResponses(responseData.responses || []);
      } catch (error) {
        console.error("Error fetching blog or responses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogData();
  }, [id]);

  // Fetch author info from token
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetch("http://localhost:9000/users/validate-token", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `${token}`,
        },
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.message === "Token is valid") {
            setAuthor(`${data.claims.FirstName} ${data.claims.LastName}`);
            setAuthorID(data.claims.UserType);
          } else {
            alert("Invalid token");
          }
        })
        .catch((error) => {
          console.error("Error validating token:", error);
          alert("Error validating token");
        });
    } else {
      alert("No token found");
    }
  }, []);

  // Handle response submission
  const handleResponseSubmit = async (e) => {
    e.preventDefault();
    if (!responseText.trim()) return;

    const newResponse = {
      blog_id: Number(id),
      content: responseText,
      author: author,
      author_id: authorID,
      created_at: new Date().toISOString(),
    };

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_CREATE_RESPONSE_API}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newResponse),
      });

      if (res.ok) {
        const data = await res.json();
        setResponses((prev) => [...prev, data]);
        setResponseText("");
        window.location.reload(); // Optional: Keep this if you want a full refresh
      } else {
        const errorData = await res.json();
        console.error("Failed to submit response:", errorData);
      }
    } catch (error) {
      console.error("Error submitting response:", error);
    }
  };

  if (loading) return <p className="text-center mt-16 text-gray-600 dark:text-gray-300 text-lg animate-pulse">Loading...</p>;

  return (
    <>
      <Breadcrumb
        pageName={blog?.title || "Blog Post"}
        description="Dive into the discussion and share your perspective."
      />

      {/* Blog Header Banner */}
      <section className="bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-600 dark:from-teal-700 dark:via-cyan-800 dark:to-blue-800 py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold text-white drop-shadow-lg leading-tight">
            {blog?.title || "Untitled Post"}
          </h1>
          <p className="mt-4 text-lg md:text-xl text-gray-100 max-w-2xl mx-auto">
            By <span className="font-semibold">{blog?.author || author || "Anonymous"}</span> •{" "}
            {blog?.created_at
              ? new Date(blog.created_at).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })
              : "Unknown Date"}
          </p>
        </div>
      </section>

      <section className="py-16 bg-gray-100 dark:bg-gray-900">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Blog Content */}
          <div className="mb-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
            <div className="prose prose-lg dark:prose-invert text-gray-800 dark:text-gray-200">
              {blog?.content || "No content available for this post."}
            </div>
            {blog?.tags && blog.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {blog.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-block px-3 py-1 text-sm font-medium text-teal-600 dark:text-teal-400 bg-teal-100 dark:bg-teal-900 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Responses Section */}
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
              Community Responses
            </h2>
            <div className="space-y-6">
              {responses.length > 0 ? (
                responses.map((resp, index) => (
                  <div
                    key={index}
                    className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow duration-300"
                  >
                    <div className="flex items-center mb-4">
                      <div className="w-10 h-10 rounded-full bg-teal-500 dark:bg-teal-600 flex items-center justify-center text-white font-bold text-lg">
                        {resp.author?.charAt(0) || "A"}
                      </div>
                      <div className="ml-4">
                        <p className="text-lg font-semibold text-gray-900 dark:text-white">
                          {resp.author || "Anonymous"}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {resp.created_at
                            ? new Date(resp.created_at).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })
                            : "Unknown"}
                        </p>
                      </div>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{resp.content}</p>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-600 dark:text-gray-400 text-lg">
                  No responses yet. Be the first to share your thoughts!
                </p>
              )}
            </div>
          </div>

          {/* Response Form */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Add Your Response</h2>
            <form onSubmit={handleResponseSubmit}>
              <textarea
                className="w-full p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-y transition-all duration-200"
                rows="5"
                placeholder="What are your thoughts?"
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
              />
              <button
                type="submit"
                className="mt-4 w-full py-3 bg-teal-500 hover:bg-teal-600 text-white font-semibold rounded-lg shadow-md transition-all duration-300 transform hover:scale-105"
                disabled={!responseText.trim()}
              >
                Submit Response
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
};

export default BlogPostPage;