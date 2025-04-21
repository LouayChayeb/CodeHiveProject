"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Breadcrumb from "@/components/Common/Breadcrumb";
import { FaThumbsUp, FaThumbsDown } from "react-icons/fa";

const ForumPage = () => {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 10;

  const [votes, setVotes] = useState<{ [key: string]: { upvotes: number, downvotes: number } }>({});

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_GET_ALL_BLOGS_API}`)
      .then((res) => res.json())
      .then((data) => {
        const sortedBlogs = data.blogrecords.sort(
          (a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime() // Newest first
        );
        setBlogs(sortedBlogs);
        const initialVotes = sortedBlogs.reduce((acc: any, blog: any) => {
          acc[blog.id] = { upvotes: 0, downvotes: 0 };
          return acc;
        }, {});
        setVotes(initialVotes);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching blogs:", error);
        setLoading(false);
      });
  }, []);

  if (loading) return <p className="text-center mt-10 text-gray-800 dark:text-gray-200 text-lg">Loading...</p>;

  const filteredBlogs = blogs.filter((blog) => {
    const searchTerm = search.toLowerCase();
    const titleMatch = blog.title.toLowerCase().includes(searchTerm);
    const tagsMatch =
      blog.tags && Array.isArray(blog.tags) && blog.tags.join(" ").toLowerCase().includes(searchTerm);
    return titleMatch || tagsMatch;
  });

  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = filteredBlogs.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(filteredBlogs.length / postsPerPage);

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handleUpvote = (id: string) => {
    setVotes((prevVotes) => ({
      ...prevVotes,
      [id]: {
        upvotes: prevVotes[id]?.upvotes + 1 || 1,
        downvotes: prevVotes[id]?.downvotes || 0,
      },
    }));
  };

  const handleDownvote = (id: string) => {
    setVotes((prevVotes) => ({
      ...prevVotes,
      [id]: {
        upvotes: prevVotes[id]?.upvotes || 0,
        downvotes: prevVotes[id]?.downvotes + 1 || 1,
      },
    }));
  };

  return (
    <>
      <Breadcrumb pageName="Forums" description="Browse through the latest discussions and share your thoughts." />

      <section className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-indigo-800 dark:via-purple-800 dark:to-pink-800 py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-extrabold text-white drop-shadow-md">Join the Conversation</h1>
          <p className="mt-4 text-xl text-gray-100 max-w-2xl mx-auto">
            Dive into a vibrant community of ideas, insights, and discussions.
          </p>
        </div>
      </section>

      <section className="py-16 bg-gray-100 dark:bg-gray-900">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-10">
            <input
              type="text"
              placeholder="Search posts by title or tags..."
              value={search}
              onChange={handleSearchChange}
              className="w-full sm:w-2/3 px-5 py-3 border border-gray-300 dark:border-gray-700 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 shadow-sm mb-4 sm:mb-0"
            />
            <Link
              href="forum-add"
              className="inline-block rounded-full bg-indigo-600 hover:bg-indigo-700 px-6 py-3 text-white font-medium transition duration-300 shadow-md"
            >
              Start a Discussion
            </Link>
          </div>

          <div className="space-y-8">
            {currentPosts.length > 0 ? (
              currentPosts.map((blog) => (
                <div
                  key={blog.id}
                  className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow duration-300 border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex flex-col space-y-4">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        <Link
                          href={`/${blog.id}/`}
                          className="text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          {blog.title || "Untitled Post"}
                        </Link>
                      </h2>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        By <span className="font-medium">{blog.author || "Unknown"}</span> •{" "}
                        {new Date(blog.created_at).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      {blog.content.substring(0, 250)}...
                      <Link href={`/${blog.id}/`} className="text-indigo-500 hover:underline ml-2">
                        Read more
                      </Link>
                    </p>
                    {blog.tags && blog.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {blog.tags.map((tag: string, index: number) => (
                          <span
                            key={index}
                            className="inline-block px-3 py-1 text-sm text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center space-x-6 pt-2 border-t border-gray-200 dark:border-gray-700">
                      <button
                        onClick={() => handleUpvote(blog.id)}
                        className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-green-500 dark:hover:text-green-400 transition-colors"
                      >
                        <FaThumbsUp />
                        <span>{votes[blog.id]?.upvotes || 0}</span>
                      </button>
                      <button
                        onClick={() => handleDownvote(blog.id)}
                        className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                      >
                        <FaThumbsDown />
                        <span>{votes[blog.id]?.downvotes || 0}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-600 dark:text-gray-400 text-lg">No posts found. Start the conversation!</p>
            )}
          </div>

          {totalPages > 1 && (
            <div className="mt-12 flex justify-center items-center space-x-4">
              <button
                onClick={handlePrevPage}
                className="px-5 py-2 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-gray-300 disabled:text-gray-500 transition-colors"
                disabled={currentPage === 1}
              >
                Previous
              </button>
              <span className="text-gray-700 dark:text-gray-300 font-medium">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={handleNextPage}
                className="px-5 py-2 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-gray-300 disabled:text-gray-500 transition-colors"
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default ForumPage;