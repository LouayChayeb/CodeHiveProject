"use client";
import Link from "next/link";
import { motion } from "framer-motion"; // For animations

const Hero = () => {
  return (
    <section
      id="home"
      className="relative z-10 overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900 pt-[120px] pb-16 md:pt-[150px] md:pb-[120px] xl:pt-[180px] xl:pb-[160px] 2xl:pt-[210px] 2xl:pb-[200px]"
    >
      {/* Background Elements */}
      <div className="absolute inset-0 z-[-1] opacity-20 dark:opacity-30">
        <svg
          className="w-full h-full"
          viewBox="0 0 1440 600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 300C200 150 400 450 720 300C1040 150 1240 450 1440 300V600H0V300Z"
            fill="url(#waveGradient)"
          />
          <defs>
            <linearGradient id="waveGradient" x1="0" y1="0" x2="1440" y2="600">
              <stop offset="0%" stopColor="#4A6CF7" />
              <stop offset="50%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#EC4899" stopOpacity="0.5" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="container mx-auto px-6">
        <div className="flex flex-wrap -mx-4">
          <div className="w-full px-4">
            <motion.div
              className="mx-auto max-w-[1000px] text-center"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              {/* Title */}
              <h1 className="mb-6 text-4xl font-extrabold leading-tight bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 bg-clip-text text-transparent sm:text-5xl md:text-6xl md:leading-snug">
                Unlock Your Potential with Expert Guidance
              </h1>

              {/* Description */}
              <p className="mb-12 text-lg leading-relaxed text-gray-700 dark:text-gray-200 sm:text-xl md:text-2xl max-w-[800px] mx-auto font-medium">
                This platform combines a Community Forum for technical support and a Corporate Learning Environment for computer science. Users can ask questions, get answers, and resolve issues in the forum, while also scheduling paid, live tutoring sessions for personalized learning and expertise exchange.
              </p>

              {/* Buttons */}
              <div className="flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-8">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    href="https://nextjstemplates.com/templates/saas-starter-startup"
                    className="inline-block rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-12 py-4 text-lg font-bold text-white shadow-xl transition-all duration-300 hover:from-blue-700 hover:to-purple-700"
                  >
                    Join the Community
                  </Link>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    href={process.env.NEXT_PUBLIC_MEET_URL || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block rounded-full bg-gradient-to-r from-gray-800 to-gray-600 px-12 py-4 text-lg font-bold text-white shadow-xl transition-all duration-300 hover:from-gray-900 hover:to-gray-700 dark:from-blue-700 dark:to-blue-500 dark:hover:from-blue-800 dark:hover:to-blue-600"
                  >
                    Book a Tutor Now
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Enhanced Background Decorations */}
      <div className="absolute right-0 top-0 z-[-1] opacity-30 lg:opacity-50">
        <svg
          width="500"
          height="600"
          viewBox="0 0 500 600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="300"
            cy="100"
            r="250"
            fill="url(#paint0_linear_25:217)"
            className="animate-pulse"
          />
          <circle
            cx="50"
            cy="200"
            r="30"
            fill="url(#paint1_radial_25:217)"
          />
          <circle
            cx="400"
            cy="400"
            r="200"
            fill="url(#paint3_linear_25:217)"
            className="animate-spin-slow"
          />
          <defs>
            <linearGradient
              id="paint0_linear_25:217"
              x1="0"
              y1="-100"
              x2="300"
              y2="400"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#4A6CF7" />
              <stop offset="1" stopColor="#4A6CF7" stopOpacity="0" />
            </linearGradient>
            <radialGradient
              id="paint1_radial_25:217"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(50 200) rotate(90) scale(30)"
            >
              <stop offset="0.1" stopColor="#8B5CF6" stopOpacity="0" />
              <stop offset="1" stopColor="#8B5CF6" stopOpacity="0.2" />
            </radialGradient>
            <linearGradient
              id="paint3_linear_25:217"
              x1="250"
              y1="0"
              x2="400"
              y2="500"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#EC4899" />
              <stop offset="1" stopColor="#EC4899" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="absolute bottom-0 left-0 z-[-1] opacity-30 lg:opacity-50">
        <svg
          width="400"
          height="300"
          viewBox="0 0 400 300"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 150C100 50 200 250 400 150"
            stroke="url(#paint0_linear_25:218)"
            strokeWidth="10"
            className="animate-draw"
          />
          <defs>
            <linearGradient
              id="paint0_linear_25:218"
              x1="0"
              y1="150"
              x2="400"
              y2="150"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#4A6CF7" stopOpacity="0" />
              <stop offset="1" stopColor="#4A6CF7" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </section>
  );
};

// Add these custom animations to your Tailwind config or CSS
const customStyles = `
  @keyframes spin-slow {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  @keyframes draw {
    0% { stroke-dasharray: 0 1000; }
    100% { stroke-dasharray: 1000 0; }
  }
  .animate-spin-slow {
    animation: spin-slow 20s linear infinite;
  }
  .animate-draw {
    stroke-dasharray: 1000;
    animation: draw 5s ease-in-out infinite;
  }
`;

export default Hero;