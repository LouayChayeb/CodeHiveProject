
"use client";
import { useEffect, useState } from "react";
import SingleBlog from "@/components/Blog/SingleBlog";
import Breadcrumb from "@/components/Common/Breadcrumb";

const TutorsPage = () => {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTutors = async () => {
      try {
        const response = await fetch(process.env.NEXT_PUBLIC_GET_ALL_TUTORS_API);
        if (!response.ok) {
          throw new Error("Failed to fetch tutors");
        }
        const data = await response.json();
        setTutors(data.tutors || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTutors();
  }, []);

  if (loading) return (
    <div className="flex justify-center items-center h-screen">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500"></div>
    </div>
  );
  if (error) return (
    <div className="text-center py-20 text-red-500">
      <p className="text-2xl font-semibold">Error: {error}</p>
    </div>
  );

  return (
    <>
      <Breadcrumb
        pageName="Our Tutors"
        description="Explore our experienced tutors available for mentorship and guidance."
      />
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {tutors.map((tutor) => (
              <div key={tutor.user_id}>
                <SingleBlog
                  blog={{
                    id: tutor.user_id,
                    title: `${tutor.first_name} ${tutor.last_name}`,
                    paragraph: `Expert in ${(tutor.skills || []).join(", ")}`,
                    image: tutor.profile_image || "/images/ChatGPT Image Mar 30, 2025, 11_07_42 PM.png",
                    author: {
                      name: `${tutor.first_name} ${tutor.last_name}`,
                      image: tutor.profile_image || "/images/ChatGPT Image Mar 30, 2025, 11_07_42 PM.png",
                      designation: "Tutor",
                    },
                    tags: ["Tutor", ...(tutor.skills || []).slice(0, 2)],
                    publishDate: "Available Now",
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default TutorsPage;