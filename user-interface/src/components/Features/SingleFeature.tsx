"use client";
import { Feature } from "@/types/feature";
import { motion } from "framer-motion"; 

const SingleFeature = ({ feature }: { feature: Feature }) => {
  const { icon, title, paragraph } = feature;

  return (
    <motion.div
      className="w-full"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
      viewport={{ once: true }}
    >
      <div className="group relative bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md transition-all duration-300 hover:shadow-lg hover:-translate-y-2 dark:shadow-gray-900">
        {/* Icon */}
        <div className="mb-8 flex h-[60px] w-[60px] items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 transition-colors duration-300 group-hover:bg-blue-200 dark:group-hover:bg-blue-800">
          {icon}
        </div>

        {/* Title */}
        <h3 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white sm:text-2xl">
          {title}
        </h3>

        {/* Paragraph */}
        <p className="text-base text-gray-600 dark:text-gray-300 leading-relaxed">
          {paragraph}
        </p>

        {/* Subtle Hover Accent */}
        <div className="absolute bottom-0 left-0 h-1 w-0 bg-blue-600 dark:bg-blue-500 transition-all duration-300 group-hover:w-full" />
      </div>
    </motion.div>
  );
};

export default SingleFeature;