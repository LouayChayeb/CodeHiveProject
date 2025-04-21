"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const ProfilePage = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authorID, setAuthorID] = useState("");
  const [userInfo, setUserInfo] = useState({ firstName: "", lastName: "", email: "" });
  
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetch("http://localhost:8050/api/auth/users/validate-token", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": token,
        },
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.message === "Token is valid") {
            const { FirstName, LastName, Email, UserType } = data.claims;
            setUserInfo({ firstName: FirstName, lastName: LastName, email: Email });
            setAuthorID(UserType);
          } else {
            alert("Invalid token");
            router.push("/login"); // Redirect to login if token is invalid
          }
        })
        .catch((error) => {
          console.error("Error validating token:", error);
          alert("Error validating token");
          router.push("/login");
        });
    } else {
      alert("No token found");
      router.push("/login");
    }
  }, [router]);

  useEffect(() => {
    if (authorID) {
      fetch(`${process.env.NEXT_PUBLIC_GET_BLOGS_API}/${authorID}`)   
        .then((response) => response.json())
        .then((data) => {
          if (data.status === "success") {
            setBlogs(data.blogs);
          } else {
            setError("No blogs found or error occurred");
          }
        })
        .catch((error) => {
          console.error("Error fetching blogs:", error);
          setError("An error occurred while fetching blogs");
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [authorID]);

  const handleDelete = async (blogId: number) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this blog?");
    if (confirmDelete) {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DELETE_BLOG_API}/${blogId}`, {
          method: "DELETE",
        });
        const data = await response.json();
        if (response.status === 200 && data.status === "success") {
          alert("Blog deleted successfully!");
          setBlogs((prevBlogs) => prevBlogs.filter((blog) => blog.id !== blogId));
        } else {
          alert("Failed to delete the blog");
        }
      } catch (error) {
        console.error("Error deleting blog:", error);
        alert("An error occurred while deleting the blog");
      }
    }
  };

  return (
    <section className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700 text-white py-16 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      {/* Profile Hero Section */}
      <div className="container mx-auto mb-12">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl flex items-center space-x-6 transform transition hover:shadow-2xl duration-300">
          <div className="w-24 h-24 rounded-full bg-gradient-to-r from-indigo-400 to-purple-500 dark:from-indigo-600 dark:to-purple-700 flex items-center justify-center text-4xl font-bold text-white shadow-md">
            {userInfo.firstName.charAt(0)}
            {userInfo.lastName.charAt(0)}
          </div>
          <div className="flex-1">
            <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              {userInfo.firstName} {userInfo.lastName}
            </h1>
            <p className="text-gray-600 dark:text-gray-300 text-lg mt-1">{userInfo.email}</p>
          </div>
          <Link href="/becomeTutor">
            <button className="px-6 py-3 bg-indigo-600 dark:bg-indigo-500 text-white rounded-full shadow-md hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-all duration-300 transform hover:scale-105">
              Become a Tutor
            </button>
          </Link>
        </div>
      </div>

      {/* Blogs Section */}
      <div className="container mx-auto">
        {loading && (
          <div className="flex justify-center items-center min-h-[50vh]">
            <div className="w-12 h-12 border-4 border-t-transparent border-white dark:border-gray-300 rounded-full animate-spin"></div>
          </div>
        )}
        {error && (
          <div className="bg-red-100 dark:bg-red-900/30 border-l-4 border-red-500 dark:border-red-400 text-red-700 dark:text-red-300 p-4 rounded-lg shadow-md text-center">
            {error}
          </div>
        )}
        {blogs.length > 0 ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((blog) => (
              <div
                key={blog.id}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 transform transition-all duration-500 hover:scale-105 hover:shadow-xl"
              >
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3 line-clamp-1">
                  {blog.title}
                </h2>
                <p className="text-gray-700 dark:text-gray-300 mb-4 line-clamp-3">
                  {blog.content}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Tags: <span className="italic">{blog.tags.join(", ")}</span>
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">
                  Created on: {new Date(blog.created_at).toLocaleDateString()}
                </p>
                <button
                  onClick={() => handleDelete(blog.id)}
                  className="w-full py-2 bg-red-500 dark:bg-red-600 text-white rounded-lg shadow-md hover:bg-red-600 dark:hover:bg-red-700 transition-all duration-300 transform hover:scale-102"
                >
                  Delete Blog
                </button>
              </div>
            ))}
          </div>
        ) : (
          !loading && (
            <p className="text-center text-gray-200 dark:text-gray-400 text-lg italic">
              No blogs found. Start sharing your knowledge!
            </p>
          )
        )}
      </div>
    </section>
  );
};

export default ProfilePage;