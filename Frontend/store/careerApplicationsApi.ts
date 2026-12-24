import { careersApi } from "./careersApi";

export interface SubmitCareerApplicationInput {
  careerId: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  resume: File;
}

export interface SubmitCareerApplicationResult {
  applicationId: string;
  status: "pending";
  createdAt: string;
}

interface ApiResponse<T> {
  status: "success";
  data: T;
}

// Inject into the already-registered public Careers API. This reuses
// NEXT_PUBLIC_API_URL and its existing reducer/middleware. No store changes.
export const careerApplicationsApi = careersApi.injectEndpoints({
  endpoints: (builder) => ({
    submitCareerApplication: builder.mutation<
      SubmitCareerApplicationResult,
      SubmitCareerApplicationInput
    >({
      query: ({ careerId, name, email, phone, message, resume }) => {
        const body = new FormData();
        body.append("careerId", careerId);
        body.append("name", name.trim());
        body.append("email", email.trim());
        body.append("phone", phone.trim());
        body.append("message", message.trim());
        body.append("resume", resume, resume.name);

        // Never manually set Content-Type; the browser supplies the multipart
        // boundary required by the backend Multer upload handler.
        return {
          url: "/career-applications",
          method: "POST",
          body,
        };
      },
      transformResponse: (
        response: ApiResponse<SubmitCareerApplicationResult>,
      ) => response.data,
    }),
  }),
  overrideExisting: false,
});

export const { useSubmitCareerApplicationMutation } = careerApplicationsApi;
