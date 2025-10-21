# AI Rules for Liviskov Professional Application

This document outlines the core technologies and specific library usage guidelines for developing the Liviskov Professional application. Adhering to these rules ensures consistency, maintainability, and leverages the strengths of the chosen tech stack.

## Tech Stack Overview

*   **Next.js (React Framework)**: The application is built using Next.js, providing server-side rendering, static site generation, and API routes for a performant and scalable React application.
*   **TypeScript**: All application code is written in TypeScript, ensuring type safety, improved code quality, and better developer experience.
*   **Tailwind CSS**: Styling is handled exclusively with Tailwind CSS, a utility-first CSS framework, for rapid and consistent UI development.
*   **shadcn/ui & Radix UI**: UI components are primarily sourced from shadcn/ui, which is built on top of Radix UI primitives, offering accessible and customizable components.
*   **Firebase**: Firebase is used for backend services, including:
    *   **Firebase Authentication**: For user management (login, signup, session handling).
    *   **Cloud Firestore**: A NoSQL document database for storing application data in real-time.
*   **React Hook Form & Zod**: Forms are managed using React Hook Form for efficient state handling and validation, with Zod providing robust schema validation.
*   **Lucide React**: A collection of beautiful and consistent open-source icons used throughout the application.
*   **Genkit AI**: Utilized for developing and deploying AI agents and flows, such as the testimonial excerpt generator.

## Library Usage Rules

To maintain a consistent and efficient development workflow, please follow these guidelines for library usage:

*   **UI Components**:
    *   Always prioritize using components from `shadcn/ui` (e.g., `Button`, `Card`, `Form`, `Input`, `Accordion`, `Sidebar`).
    *   If a required component is not available in `shadcn/ui` or needs significant customization, create a new component in `src/components/` using Tailwind CSS for styling. Do **not** modify existing `shadcn/ui` component files directly.
*   **Styling**:
    *   All styling must be done using **Tailwind CSS** classes. Avoid writing custom CSS or inline styles unless absolutely necessary for dynamic, computed styles.
*   **Forms**:
    *   Use **React Hook Form** for all form management (e.g., `useForm`, `FormField`).
    *   Use **Zod** for defining and validating form schemas.
*   **Icons**:
    *   Use icons from the **`lucide-react`** library. Import them directly by name (e.g., `import { Home, LogOut } from 'lucide-react';`).
*   **Firebase Integration**:
    *   For Firebase Authentication, use the `useUser` hook from `src/firebase/provider.tsx` to access the current user's state.
    *   For Firestore data fetching, use the custom hooks `useCollection` and `useDoc` from `src/firebase/firestore/`. Ensure that the query or document reference passed to these hooks is **memoized** using `useMemoFirebase`.
    *   For non-blocking Firestore write operations (set, add, update, delete), use the functions provided in `src/firebase/non-blocking-updates.tsx`.
    *   For non-blocking Firebase Auth operations (sign-in, sign-up), use the functions provided in `src/firebase/non-blocking-login.tsx`.
*   **Toasts/Notifications**:
    *   Use the `useToast` hook from `src/hooks/use-toast.ts` for displaying all user notifications.
*   **Routing**:
    *   Utilize **Next.js App Router** for all navigation within the application. Use `next/link` for client-side transitions and `next/navigation` hooks (`useRouter`) for programmatic navigation.
*   **AI Agents**:
    *   All AI agent development and integration should be done using **Genkit AI**, following the patterns established in the `src/ai` directory.