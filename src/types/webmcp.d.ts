// HTML attributes from the WebMCP draft that let AI agents use a form as a
// tool (see contact-form.tsx). React passes them to the DOM as-is; this only
// tells TypeScript they exist.
import "react";
/* eslint-disable @typescript-eslint/no-unused-vars -- React declares these interfaces with a type parameter, so the merge must repeat it. */

declare module "react" {
  interface FormHTMLAttributes<T> {
    toolname?: string;
    tooldescription?: string;
  }
  interface InputHTMLAttributes<T> {
    toolparamdescription?: string;
  }
  interface TextareaHTMLAttributes<T> {
    toolparamdescription?: string;
  }
}
