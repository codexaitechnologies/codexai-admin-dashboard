// Course API Types and Interfaces

export interface CurriculumTopic {
  title: string;
  topics: string[];
  week: string;
}

export interface ColorClass {
  border: string;
  badge: string;
  hoverBorder: string;
  icon: string;
  from: string;
  to: string;
  hoverShadow: string;
}

export interface Course {
  courseId: string;
  title: string;
  description: string;
  price: string;
  duration: string;
  link: string;
  iconName: string;
  image?: string;
  color?: string;
  projectCount: string;
  colorClass: ColorClass;
  features: string[];
  highlights: string[];
  outcomes: string[];
  curriculum: CurriculumTopic[];
  createdAt: string;
  updatedAt: string;
  isFlagship: boolean;
  emiInstallments?: number;
}

export interface CoursesResponse {
  message: string;
  count: number;
  total: number;
  scannedCount: number;
  courses: Course[];
  hasMore: boolean;
}

export interface CourseDetailResponse {
  message: string;
  course: Course;
}

export interface GetCoursesParams {
  limit?: number;
  offset?: number;
}

export interface CourseError {
  message: string;
  code?: string;
}
