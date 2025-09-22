import React, { useRef } from "react";
import styled from "styled-components";
import emailjs from "emailjs-com";
import { FaFacebook, FaInstagram, FaLinkedin } from "react-icons/fa";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;       /* center horizontally */
  justify-content: center;   /* center vertically (optional) */
  padding: 1px;
  min-height: 100vh;         /* full viewport height */
  text-align: center;        /* center text for title/paragraph */
  gap: 10px;                 /* spacing between items */
`;



const Title = styled.h1`
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 0;
`;


const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 400px;
  width: 100%;
  margin: 0 auto;   /* center horizontally */
`;



const Input = styled.input`
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #ccc;
`;

const TextArea = styled.textarea`
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #ccc;
`;

const Button = styled.button`
  padding: 12px;
  border-radius: 8px;
  border: none;
  background: #007bff;
  color: white;
  font-weight: bold;
  cursor: pointer;
  margin-bottom:20px;
`;

const FooterContainer = styled.footer`
  background: ${({ theme }) => theme.bg_light || "#f5f5f5"};
  color: ${({ theme }) => theme.text_primary || "#333"};
  padding: 20px 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  border-top: 1px solid ${({ theme }) => theme.text_secondary + 40 || "#ccc"};
`;

const ContactInfo = styled.p`
  font-size: 14px;
  margin: 0;
`;

const SocialLinks = styled.div`
  display: flex;
  gap: 16px;

  a {
    color: ${({ theme }) => theme.text_primary || "#333"};
    font-size: 20px;
    transition: color 0.3s ease;

    &:hover {
      color: ${({ theme }) => theme.primary || "#007bff"};
    }
  }
`;

const Contact = () => {
  const formRef = useRef();

  const sendEmail = (e) => {
    e.preventDefault();

    emailjs
      .sendForm(
        "service_6e7irvi",   // replace with your EmailJS Service ID
        "template_0q956vo",  // replace with your EmailJS Template ID
        formRef.current,
        "-49yRS52KZ_SII5M9"    // replace with your EmailJS Public Key
      )
      .then(
        (result) => {
          alert("Message sent successfully ✅");
          formRef.current.reset();
        },
        (error) => {
          alert("Failed to send ❌: " + error.text);
        }
      );
  };

  return (
    <Container>
        <Title> Contact Us</Title>
      <p>Have any questions? Fill out the form below and we’ll get back to you.</p>
      <Form ref={formRef} onSubmit={sendEmail}>
        <Input type="text" name="user_name" placeholder="Your Name" required />
        <Input type="tel" name="user_phone" placeholder="Your Phone Number" required />
        <TextArea name="message" rows="5" placeholder="Your Message" required />
        <Button type="submit">Send Message</Button>
      </Form>

      
      <FooterContainer>
      <ContactInfo>📞 +91-8052543766,+91-7355034299</ContactInfo>

      <SocialLinks>
        <a
          href="https://facebook.com/profile "
          target="_blank"
          rel="noopener noreferrer"
        >
          <FaFacebook />
        </a>
        <a
          href="https://instagram.com/heartness__monster"
          target="_blank"
          rel="noopener noreferrer"
        >
          <FaInstagram />
        </a>
        <a
          href="https://linkedin.com/in/vikash_kumar_bind"
          target="_blank"
          rel="noopener noreferrer"
        >
          <FaLinkedin />
        </a>
      </SocialLinks>

      <ContactInfo>© {new Date().getFullYear()} Fitness Tracker</ContactInfo>
    </FooterContainer>
      
    </Container>
  );
};

export default Contact;
