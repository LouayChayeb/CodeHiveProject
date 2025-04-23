"use client";

import { Blog } from "@/types/blog";
import Link from "next/link";
import { FaMessage } from "react-icons/fa6";
import { useRouter } from "next/navigation";
import Image from "next/image";

const SingleBlog = ({ blog }: { blog: Blog }) => {
  const { id, title, paragraph, image, author, tags, publishDate } = blog;
  const router = useRouter();

  const handleContact = async () => {
    const [firstName, lastName] = title.split(" ");

    try {
      const response = await fetch(
        `http://localhost:8050/api/chat/ws/createRoom?firstname=${firstName}&lastname=${lastName}`,
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();
      if (response.ok) {
        alert(`Room created: ${data.room_name}`);
        router.push("/allchat");
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error("Failed to create room:", error);
    }
  };

  return (

    <div className="group relative overflow-hidden rounded-xl shadow-md transition-all duration-300 hover:shadow-xl dark:shadow-gray-800">
      <div className="bg-white dark:bg-gray-800">
        {/* Image Section */}
        <Link href={`/blog-details/${id}`} className="relative block h-56 w-full">
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span className="absolute right-4 top-4 z-10 inline-flex items-center justify-center rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">

            {tags[0]}
          </span>
        </Link>

        {/* Content Section */}
        <div className="p-6">
          {/* Title */}
          <h3>
            <Link
              href={`/blog-details/${id}`}
              className="mb-2 block text-xl font-semibold text-gray-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400 transition-colors"
            >
              {title}
            </Link>
          </h3>

          {/* Paragraph */}
          <p className="mb-4 text-base text-gray-600 dark:text-gray-300 line-clamp-2">
            {paragraph}
          </p>

          {/* Author Info */}
          <div className="flex items-center mb-4">
            <Image
              src={author.image || "/default-profile.jpg"}
              alt={author.name}
              width={40}
              height={40}
              className="rounded-full mr-3"
            />
            <div>
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                {author.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {author.designation}
              </p>
            </div>
          </div>

          {/* Tags and Publish Date */}
          <div className="flex justify-between items-center mb-4">
            <div className="flex flex-wrap gap-2">
              {tags.slice(0, 2).map((tag, index) => (
                <span
                  key={index}
                  className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-xs font-semibold px-2 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {publishDate}
            </span>
          </div>

          {/* Contact Button */}
          <div className="flex justify-center">
            <button
              onClick={handleContact}
              className="flex items-center px-5 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors duration-200"
            >
              <FaMessage className="mr-2" />
              Contact Now
            </button>
          </div>
        </div>
      </div>

      </div>

  );
};

export default SingleBlog;