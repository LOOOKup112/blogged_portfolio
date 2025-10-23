import React from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import "./login.css";
import { login } from "../../utils/auth";
import { useNavigate } from "react-router-dom";

// Add to your CSS (login.css):
// .error-message { color: red; margin-top: 4px; font-size: 0.95em; }

const validationSchema = Yup.object({
  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .matches(/[a-z]/, "Password must have a lowercase letter")
    .matches(/[A-Z]/, "Password must have an uppercase letter")
    .matches(/[0-9]/, "Password must have a number")
    .matches(/[@$!%*?&]/, "Password must have a special character")
    .required("Password is required"),
});

const Login = () => {
  const navigate = useNavigate()
  return <div className="login-wrapper">
    <Formik
      initialValues={{ email: "", password: "" }}
      validationSchema={validationSchema}
      onSubmit={async (values, { setStatus, setSubmitting }) => {
        setStatus(null);
        setSubmitting(true);
        try {
          const response = await login(values);
            if (
              response.status === 200 && 
              response.data &&
              response.data.response &&
              response.data.response.token
            ) {
              // Save token to localStorage
              localStorage.setItem("token", response.data.response.token);
              // Redirect to /dashboard
              navigate("/dashboard");
              setStatus("success");
            } else {
              setStatus("error");
            }
        } catch {
          setStatus("error");
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({ isSubmitting, status, touched, errors }) => (
        <Form className="login-form">
          <h2>Sign In</h2>
          <div>
            <Field
              className="login-input"
              type="email"
              name="email"
              placeholder="Email"
            />
            <ErrorMessage name="email">
              {msg =>
                touched.email && errors.email ? (
                  <div className="error-message">{msg}</div>
                ) : null
              }
            </ErrorMessage>
          </div>
          <div>
            <Field
              className="login-input"
              type="password"
              name="password"
              placeholder="Password"
            />
            <ErrorMessage name="password">
              {msg =>
                touched.password && errors.password ? (
                  <div className="error-message">{msg}</div>
                ) : null
              }
            </ErrorMessage>
        </div>
          <button
            className="login-submit"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing In..." : "Sign In"}
          </button>
          {status === "success" && (
            <div className="login-msg success">Login! (fake API used)</div>
          )}
          {status === "error" && (
            <div className="login-msg error">Login failed. Try again.</div>
          )}
        </Form>
      )}
    </Formik>
  </div>
  }

export default Login;
