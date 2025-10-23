import React, { useState } from "react";
import "./contact.css";
import emailjs from '@emailjs/browser';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    let hasErrors = false;
    let newErrors = { ...errors };

    if (!formData.name) {
      newErrors.name = "Name is required";
      hasErrors = true;
    }

    if (!formData.email) {
      newErrors.email = "Email is required";
      hasErrors = true;
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Invalid email address";
      hasErrors = true;
    }

    if (!formData.subject) {
      newErrors.subject = "Subject is required";
      hasErrors = true;
    }

    if (!formData.message) {
      newErrors.message = "Message is required";
      hasErrors = true;
    }

    try {
      emailjs
        .send(
          "service_uetd6to",
          "template_5902p1b",
          {
            ...formData, to_name: 'Rajiv'
        },
      'oZuM4L1zoCNAnpUX0'
        )
        .then(
          (result) => {
            setFormData({
              name: "",
              email: "",
              subject: "",
              message: "",
            });
            setSuccessMessage("Your message was sent!");
            setTimeout(() => setSuccessMessage(""), 3000);
          },
          (error) => {
            setErrorMessage(error || "Something went wrong");
          }
        );
    } catch (error) {
        setErrorMessage(error || "Something went wrong"); 
    }
    setErrors(newErrors);
  };

  return (
    <section className="contact container section" id="contact">
      <h2 className="section__title">Get In Touch</h2>

      <div className="contact__container grid">
        <div className="contact__info">
          <h3 className="contact__title">Let's talk about everything!</h3>
          <p className="contact__details">
            Don't like forms? Send me an email. 👋
          </p>
          {/* Added Image */}
          <img src="/email.png" alt="Send Message" className="contact__image" />
        </div>

        <form onSubmit={handleSubmit} className="contact__form">
          <div className="contact__form-group">
            <div className="contact__form-div">
              <input
                type="text"
                className="contact__form-input"
                placeholder="Insert your name"
                name="name"
                value={formData.name}
                onChange={handleChange}
              />
              {errors.name && <p className="error">{errors.name}</p>}
            </div>

            <div className="contact__form-div">
              <input
                type="email"
                className="contact__form-input"
                placeholder="Insert your email"
                name="email"
                value={formData.email}
                onChange={handleChange}
              />
              {errors.email && <p className="error">{errors.email}</p>}
            </div>
          </div>

          <div className="contact__form-div">
            <input
              type="text"
              className="contact__form-input"
              placeholder="Insert your subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
            />
            {errors.subject && <p className="error">{errors.subject}</p>}
          </div>

          <div className="contact__form-div contact__form-area">
            <textarea
              name="message"
              cols="30"
              rows="10"
              className="contact__form-input"
              placeholder="Write your message"
              value={formData.message}
              onChange={handleChange}
            ></textarea>
            {errors.message && <p className="error">{errors.message}</p>}
          </div>

          <button className="btn">Send Message</button>
        </form>
        {successMessage && <p className="success">{successMessage}</p>}
      </div>
    </section>
  );
};

export default Contact;
