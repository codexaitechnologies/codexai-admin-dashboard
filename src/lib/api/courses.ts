// Courses API functions
import { apiClient } from "./client";
import { logger } from "../utils/logger";
import type { CoursesResponse, GetCoursesParams, CourseError, Course, CourseDetailResponse } from "./types.courses";

/**
 * Fetch all courses with optional pagination
 */
export async function getCourses(params?: GetCoursesParams): Promise<CoursesResponse> {
  try {
    const searchParams = new URLSearchParams();
    
    if (params?.limit) {
      searchParams.append("limit", params.limit.toString());
    } else {
      searchParams.append("limit", "10");
    }

    if (params?.offset) {
      searchParams.append("offset", params.offset.toString());
    }

    const queryString = searchParams.toString();
    const endpoint = `/courses${queryString ? `?${queryString}` : ""}`;

    logger.info("Fetching courses", { limit: params?.limit, offset: params?.offset });

    const response = await apiClient.get<CoursesResponse>(endpoint);

    logger.info("Courses fetched successfully", {
      count: response.count,
      total: response.total,
    });

    return response;
  } catch (error) {
    const courseError = error as CourseError;
    logger.error("Failed to fetch courses:", courseError.message);
    throw courseError;
  }
}

/**
 * Get a single course by ID
 */
export async function getCourseById(courseId: string): Promise<Course> {
  try {
    logger.info("Fetching course by ID:", courseId);

    const response = await apiClient.get<CourseDetailResponse>(`/courses/${courseId}`);

    logger.info("Course fetched successfully", { courseId });

    return response.course;
  } catch (error) {
    const courseError = error as CourseError;
    logger.error("Failed to fetch course:", courseError.message);
    throw courseError;
  }
}

/**
 * Create a new course (admin only)
 */
export async function createCourse(courseData: any): Promise<{ course: any }> {
  try {
    logger.info("Creating new course", { title: courseData.title });

    const response = await apiClient.post<{ course: any }>("/courses", courseData);

    logger.info("Course created successfully", { courseId: response.course.courseId });

    return response;
  } catch (error) {
    const courseError = error as CourseError;
    logger.error("Failed to create course:", courseError.message);
    throw courseError;
  }
}

/**
 * Update a course (admin only)
 */
export async function updateCourse(courseId: string, courseData: any): Promise<{ course: any }> {
  try {
    logger.info("Updating course", { courseId });

    const response = await apiClient.put<{ course: any }>(`/courses/${courseId}`, courseData);

    logger.info("Course updated successfully", { courseId });

    return response;
  } catch (error) {
    const courseError = error as CourseError;
    logger.error("Failed to update course:", courseError.message);
    throw courseError;
  }
}

/**
 * Delete a course (admin only)
 */
export async function deleteCourse(courseId: string): Promise<{ message: string }> {
  try {
    logger.info("Deleting course", { courseId });

    const response = await apiClient.delete<{ message: string }>(`/courses/${courseId}`);

    logger.info("Course deleted successfully", { courseId });

    return response;
  } catch (error) {
    const courseError = error as CourseError;
    logger.error("Failed to delete course:", courseError.message);
    throw courseError;
  }
}
